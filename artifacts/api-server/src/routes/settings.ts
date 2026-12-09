import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import {
  db,
  appSettingsTable,
  interviewItemsTable,
} from "@workspace/db";
import { UpdateSettingsBody } from "@workspace/api-zod";
import { ensureUserSettings } from "../lib/seed";

const router: IRouter = Router();

router.get("/settings", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    const settings = await ensureUserSettings(req.user.id);
    res.json(settings);
  } catch (err) {
    req.log.error({ err }, "Failed to load settings");
    res.status(500).json({ error: "Failed to load settings" });
  }
});

router.patch("/settings", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    const parsed = UpdateSettingsBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid settings update" });
      return;
    }

    const existing = await ensureUserSettings(req.user.id);
    const [updated] = await db
      .update(appSettingsTable)
      .set(parsed.data)
      .where(eq(appSettingsTable.id, existing.id))
      .returning();

    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to update settings");
    res.status(500).json({ error: "Failed to update settings" });
  }
});

router.get("/export", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    const settings = await ensureUserSettings(req.user.id);
    const rows = await db
      .select()
      .from(interviewItemsTable)
      .where(eq(interviewItemsTable.userId, req.user.id))
      .orderBy(desc(interviewItemsTable.createdAt));

    res.json({
      exportedAt: new Date().toISOString(),
      items: rows.map((row) => ({
        ...row,
        eventTime: row.eventTime ? row.eventTime.toISOString() : null,
        deadline: row.deadline ? row.deadline.toISOString() : null,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      })),
      settings,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to export data");
    res.status(500).json({ error: "Failed to export data" });
  }
});

router.delete("/data", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    await db
      .delete(interviewItemsTable)
      .where(eq(interviewItemsTable.userId, req.user.id));

    const existing = await ensureUserSettings(req.user.id);
    await db
      .update(appSettingsTable)
      .set({
        remindersEnabled: true,
        reminderHoursBefore: 24,
        notificationCaptureEnabled: true,
        batterySaverEnabled: false,
        uploadOnMobileData: false,
        quietHoursEnabled: false,
        quietHoursStart: "23:00",
        quietHoursEnd: "07:00",
        onboardingCompleted: false,
        onboardingMode: null,
        onboardingStep: 1,
        observedFailure: false,
      })
      .where(eq(appSettingsTable.id, existing.id));

    res.json({ deleted: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete all data");
    res.status(500).json({ error: "Failed to delete data" });
  }
});

export default router;
