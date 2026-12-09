import { Router, type IRouter } from "express";
import { eq, desc, and, ilike } from "drizzle-orm";
import { db, interviewItemsTable, type InterviewItemRow } from "@workspace/db";
import {
  ListItemsQueryParams,
  CreateItemFromPasteBody,
  GetItemParams,
  UpdateItemParams,
  UpdateItemBody,
  DeleteItemParams,
} from "@workspace/api-zod";
import {
  parseRawInvite,
  computeMissingFlags,
  computeReminderStrip,
  deriveStatus,
  isDoneStatus,
} from "../lib/inviteParser";
import { seedInitialDataIfEmpty } from "../lib/seed";

const router: IRouter = Router();

function serializeItem(row: InterviewItemRow) {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    channel: row.channel,
    type: row.type,
    status: row.status,
    eventTime: row.eventTime ? row.eventTime.toISOString() : null,
    deadline: row.deadline ? row.deadline.toISOString() : null,
    selectedLink: row.selectedLink,
    missingFlags: row.missingFlags ?? [],
    fieldSources: row.fieldSources ?? {},
    linkCandidates: row.linkCandidates ?? [],
    excerpts: row.excerpts ?? [],
    rawInvite: row.rawInvite,
    prepNote: row.prepNote ?? "",
    reminderStrip: row.reminderStrip,
    importReason: row.importReason,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

router.get("/items", async (req, res) => {
  try {
    await seedInitialDataIfEmpty();
    const parsedQuery = ListItemsQueryParams.safeParse(req.query);
    if (!parsedQuery.success) {
      res.status(400).json({ error: "Invalid query parameters" });
      return;
    }
    const { channel, status, type } = parsedQuery.data;
    const conditions = [];
    if (channel) conditions.push(ilike(interviewItemsTable.channel, channel));
    if (status) conditions.push(ilike(interviewItemsTable.status, status));
    if (type) conditions.push(ilike(interviewItemsTable.type, type));

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(interviewItemsTable)
            .where(and(...conditions))
            .orderBy(desc(interviewItemsTable.createdAt))
        : await db
            .select()
            .from(interviewItemsTable)
            .orderBy(desc(interviewItemsTable.createdAt));

    res.json(rows.map(serializeItem));
  } catch (err) {
    req.log.error({ err }, "Failed to list items");
    res.status(500).json({ error: "Failed to load timeline items" });
  }
});

router.get("/items/needs-review", async (req, res) => {
  try {
    await seedInitialDataIfEmpty();
    const rows = await db
      .select()
      .from(interviewItemsTable)
      .orderBy(desc(interviewItemsTable.createdAt));

    const reviewItems = rows.filter(
      (row) =>
        !isDoneStatus(row.status) &&
        ((row.missingFlags && row.missingFlags.length > 0) ||
          (!row.eventTime && !row.deadline)),
    );

    res.json(reviewItems.map(serializeItem));
  } catch (err) {
    req.log.error({ err }, "Failed to list needs-review items");
    res.status(500).json({ error: "Failed to load review queue" });
  }
});

router.get("/items/summary", async (req, res) => {
  try {
    await seedInitialDataIfEmpty();
    const rows = await db.select().from(interviewItemsTable);
    const now = new Date();

    let overdueCount = 0;
    let todayCount = 0;
    let upcomingCount = 0;
    let undatedCount = 0;
    let doneCount = 0;
    let needsReviewCount = 0;

    for (const row of rows) {
      if (isDoneStatus(row.status)) {
        doneCount++;
        continue;
      }

      if (
        (row.missingFlags && row.missingFlags.length > 0) ||
        (!row.eventTime && !row.deadline)
      ) {
        needsReviewCount++;
      }

      const target = row.eventTime ?? row.deadline;
      if (!target) {
        undatedCount++;
      } else if (
        row.status.toLowerCase() === "overdue" ||
        target.getTime() < now.getTime()
      ) {
        overdueCount++;
      } else if (isSameLocalDay(target, now)) {
        todayCount++;
      } else {
        upcomingCount++;
      }
    }

    res.json({
      overdueCount,
      todayCount,
      upcomingCount,
      undatedCount,
      doneCount,
      needsReviewCount,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to compute timeline summary");
    res.status(500).json({ error: "Failed to compute timeline summary" });
  }
});

router.post("/items/paste", async (req, res) => {
  try {
    const parsed = CreateItemFromPasteBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Raw invite text is required" });
      return;
    }

    const result = parseRawInvite(parsed.data.rawInvite, parsed.data.channel);

    const [created] = await db
      .insert(interviewItemsTable)
      .values({
        company: result.company,
        role: result.role,
        channel: result.channel,
        type: result.type,
        status: result.status,
        eventTime: result.eventTime,
        deadline: result.deadline,
        selectedLink: result.selectedLink,
        missingFlags: result.missingFlags,
        fieldSources: result.fieldSources,
        linkCandidates: result.linkCandidates,
        excerpts: result.excerpts,
        rawInvite: parsed.data.rawInvite,
        prepNote: "",
        reminderStrip: result.reminderStrip,
        importReason: result.importReason,
      })
      .returning();

    res.status(201).json(serializeItem(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create item from paste");
    res.status(500).json({ error: "Failed to parse and save invite" });
  }
});

router.get("/items/:id", async (req, res) => {
  try {
    const parsedParams = GetItemParams.safeParse({ id: Number(req.params.id) });
    if (!parsedParams.success) {
      res.status(400).json({ error: "Invalid item id" });
      return;
    }

    const [item] = await db
      .select()
      .from(interviewItemsTable)
      .where(eq(interviewItemsTable.id, parsedParams.data.id))
      .limit(1);

    if (!item) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json(serializeItem(item));
  } catch (err) {
    req.log.error({ err }, "Failed to get item");
    res.status(500).json({ error: "Failed to load item" });
  }
});

router.patch("/items/:id", async (req, res) => {
  try {
    const parsedParams = UpdateItemParams.safeParse({
      id: Number(req.params.id),
    });
    if (!parsedParams.success) {
      res.status(400).json({ error: "Invalid item id" });
      return;
    }
    const parsedBody = UpdateItemBody.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ error: "Invalid update payload" });
      return;
    }

    const [existing] = await db
      .select()
      .from(interviewItemsTable)
      .where(eq(interviewItemsTable.id, parsedParams.data.id))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    const patch = parsedBody.data;
    const nextSources = { ...(existing.fieldSources ?? {}) };

    const nextCompany =
      patch.company !== undefined ? patch.company : existing.company;
    if (patch.company !== undefined) {
      nextSources.company = patch.company ? "user" : null;
    }

    const nextRole = patch.role !== undefined ? patch.role : existing.role;
    if (patch.role !== undefined) {
      nextSources.role = patch.role ? "user" : null;
    }

    const nextChannel =
      patch.channel !== undefined ? patch.channel : existing.channel;
    if (patch.channel !== undefined) {
      nextSources.channel = patch.channel ? "user" : null;
    }

    const nextType = patch.type !== undefined ? patch.type : existing.type;
    if (patch.type !== undefined) {
      nextSources.type = patch.type ? "user" : null;
    }

    const nextEventTime =
      patch.eventTime !== undefined
        ? patch.eventTime
          ? new Date(patch.eventTime)
          : null
        : existing.eventTime;
    if (patch.eventTime !== undefined) {
      nextSources.eventTime = patch.eventTime ? "user" : null;
    }

    const nextDeadline =
      patch.deadline !== undefined
        ? patch.deadline
          ? new Date(patch.deadline)
          : null
        : existing.deadline;
    if (patch.deadline !== undefined) {
      nextSources.deadline = patch.deadline ? "user" : null;
    }

    const nextSelectedLink =
      patch.selectedLink !== undefined
        ? patch.selectedLink
        : existing.selectedLink;
    if (patch.selectedLink !== undefined) {
      nextSources.selectedLink = patch.selectedLink ? "user" : null;
    }

    const nextPrepNote =
      patch.prepNote !== undefined ? patch.prepNote : existing.prepNote;

    const requestedStatus =
      patch.status !== undefined ? patch.status : existing.status;
    if (patch.status !== undefined) {
      nextSources.status = "user";
    }

    const hadAmbiguous =
      (existing.missingFlags ?? []).includes("Needs confirmation") &&
      !nextEventTime;

    const nextMissingFlags = computeMissingFlags({
      company: nextCompany,
      role: nextRole,
      eventTime: nextEventTime,
      deadline: nextDeadline,
      selectedLink: nextSelectedLink,
      linkCandidatesCount: (existing.linkCandidates ?? []).length,
      hasAmbiguousDate: hadAmbiguous,
      status: requestedStatus,
    });

    const nextStatus =
      patch.status !== undefined
        ? patch.status
        : deriveStatus(
            nextEventTime,
            nextDeadline,
            existing.status,
            nextMissingFlags,
          );

    const nextReminderStrip = computeReminderStrip(
      nextEventTime,
      nextDeadline,
      nextStatus,
    );

    const [updated] = await db
      .update(interviewItemsTable)
      .set({
        company: nextCompany,
        role: nextRole,
        channel: nextChannel,
        type: nextType,
        status: nextStatus,
        eventTime: nextEventTime,
        deadline: nextDeadline,
        selectedLink: nextSelectedLink,
        missingFlags: nextMissingFlags,
        fieldSources: nextSources,
        prepNote: nextPrepNote,
        reminderStrip: nextReminderStrip,
        updatedAt: new Date(),
      })
      .where(eq(interviewItemsTable.id, existing.id))
      .returning();

    res.json(serializeItem(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update item");
    res.status(500).json({ error: "Failed to update item" });
  }
});

router.delete("/items/:id", async (req, res) => {
  try {
    const parsedParams = DeleteItemParams.safeParse({
      id: Number(req.params.id),
    });
    if (!parsedParams.success) {
      res.status(400).json({ error: "Invalid item id" });
      return;
    }

    const [deleted] = await db
      .delete(interviewItemsTable)
      .where(eq(interviewItemsTable.id, parsedParams.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json({ deleted: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete item");
    res.status(500).json({ error: "Failed to delete item" });
  }
});

export default router;
