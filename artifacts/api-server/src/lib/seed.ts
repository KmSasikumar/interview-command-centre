import { db, interviewItemsTable, appSettingsTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { logger } from "./logger";

export async function ensureDefaultSettings() {
  const existing = await db.select().from(appSettingsTable).limit(1);
  if (existing.length > 0) {
    return existing[0];
  }
  const [created] = await db
    .insert(appSettingsTable)
    .values({
      notificationCaptureEnabled: true,
      batterySaverEnabled: false,
      uploadOnMobileData: false,
      quietHoursEnabled: true,
      quietHoursStart: "23:00",
      quietHoursEnd: "07:00",
      batteryStatus: null,
      notificationAccessStatus: null,
      batteryOptimizationState: null,
      listenerConnectionState: null,
      aiIngestStatus: "Held",
      onboardingCompleted: false,
      onboardingMode: null,
      onboardingStep: 1,
      observedFailure: false,
    })
    .returning();
  return created;
}

let seedPromise: Promise<void> | null = null;

export async function seedInitialDataIfEmpty() {
  if (!seedPromise) {
    seedPromise = runSeedIfEmpty().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeedIfEmpty() {
  await ensureDefaultSettings();

  const [{ value }] = await db
    .select({ value: count() })
    .from(interviewItemsTable);

  if (Number(value) > 0) {
    return;
  }

  const now = Date.now();
  const twoHoursAgo = new Date(now - 2 * 60 * 60 * 1000);
  const inEighteenHours = new Date(now + 18 * 60 * 60 * 1000);
  const inTwentyTwoHours = new Date(now + 22 * 60 * 60 * 1000);

  await db.insert(interviewItemsTable).values([
    {
      company: "Violet Lantern Works",
      role: "Android Engineer",
      channel: "Gmail",
      type: "Interview",
      status: "Overdue",
      eventTime: twoHoursAgo,
      deadline: null,
      selectedLink: "https://meet.google.com/vlw-android-panel",
      missingFlags: [],
      fieldSources: {
        company: "parser",
        role: "parser",
        channel: "user",
        type: "parser",
        status: "parser",
        eventTime: "parser",
        selectedLink: "parser",
      },
      linkCandidates: [
        {
          url: "https://meet.google.com/vlw-android-panel",
          label: "Google Meet link",
          excerpt: "Join via Google Meet: https://meet.google.com/vlw-android-panel",
          order: 1,
        },
      ],
      excerpts: [
        {
          field: "company",
          text: "Interview with Violet Lantern Works",
          order: 1,
        },
        {
          field: "role",
          text: "Role: Android Engineer",
          order: 2,
        },
        {
          field: "link",
          text: "Join via Google Meet: https://meet.google.com/vlw-android-panel",
          order: 3,
        },
      ],
      rawInvite:
        "Subject: Technical Interview with Violet Lantern Works\nRole: Android Engineer\nJoin via Google Meet: https://meet.google.com/vlw-android-panel\nPlease join 5 minutes early.",
      prepNote: "",
      reminderStrip: null,
      importReason: "Imported from manual paste (Gmail)",
    },
    {
      company: "Paper Comet Labs",
      role: "Product Engineering Intern",
      channel: "LinkedIn",
      type: "Assessment",
      status: "Scheduled",
      eventTime: inEighteenHours,
      deadline: inTwentyTwoHours,
      selectedLink: null,
      missingFlags: ["Missing link"],
      fieldSources: {
        company: "parser",
        role: "parser",
        channel: "user",
        type: "parser",
        status: "parser",
        eventTime: "parser",
        deadline: "parser",
      },
      linkCandidates: [
        {
          url: "https://assessment.papercomet.example/portal/round-1",
          label: "Candidate link 1",
          excerpt:
            "Assessment portal: https://assessment.papercomet.example/portal/round-1",
          order: 1,
        },
        {
          url: "https://meet.google.com/pcl-kickoff-room",
          label: "Google Meet link",
          excerpt:
            "Optional Q&A room: https://meet.google.com/pcl-kickoff-room",
          order: 2,
        },
      ],
      excerpts: [
        {
          field: "company",
          text: "Paper Comet Labs — Assessment Invite",
          order: 1,
        },
        {
          field: "link",
          text: "Assessment portal: https://assessment.papercomet.example/portal/round-1",
          order: 2,
        },
        {
          field: "link",
          text: "Optional Q&A room: https://meet.google.com/pcl-kickoff-room",
          order: 3,
        },
      ],
      rawInvite:
        "Paper Comet Labs — Assessment Invite\nRole: Product Engineering Intern\nPlease submit your assessment within 24 hours.\nAssessment portal: https://assessment.papercomet.example/portal/round-1\nOptional Q&A room: https://meet.google.com/pcl-kickoff-room",
      prepNote: "",
      reminderStrip: "Reminder · Deadline in 24 hours",
      importReason: "Imported from manual paste (LinkedIn)",
    },
    {
      company: "Indigo Teacup Studio",
      role: "Mobile UI Developer",
      channel: "Gmail",
      type: "Interview",
      status: "Pending",
      eventTime: null,
      deadline: null,
      selectedLink: null,
      missingFlags: ["Missing date", "Missing link"],
      fieldSources: {
        company: "parser",
        role: "parser",
        channel: "user",
        type: "parser",
        status: "parser",
      },
      linkCandidates: [],
      excerpts: [
        {
          field: "company",
          text: "Indigo Teacup Studio would like to schedule a conversation",
          order: 1,
        },
        {
          field: "role",
          text: "Role: Mobile UI Developer",
          order: 2,
        },
      ],
      rawInvite:
        "Hi,\nIndigo Teacup Studio would like to schedule a conversation for the Mobile UI Developer role. Reply with your availability and we will send a meeting link.",
      prepNote: "",
      reminderStrip: null,
      importReason: "Imported from manual paste (Gmail)",
    },
    {
      company: null,
      role: null,
      channel: "WhatsApp",
      type: "Interview",
      status: "Pending",
      eventTime: null,
      deadline: null,
      selectedLink: null,
      missingFlags: ["Needs confirmation", "Missing link"],
      fieldSources: {
        channel: "user",
        type: "parser",
        status: "parser",
      },
      linkCandidates: [],
      excerpts: [
        {
          field: "eventTime",
          text: "Friday 3 PM",
          order: 1,
        },
      ],
      rawInvite:
        "Can we do the interview Friday 3 PM? Will share the call link once you confirm.",
      prepNote: "",
      reminderStrip: null,
      importReason: "Imported from manual paste (WhatsApp)",
    },
  ]);

  logger.info("Seeded initial Interview Command Centre items");
}
