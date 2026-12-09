import { db, appSettingsTable, interviewItemsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const LEGACY_SAMPLE_HASHES = [
  "a682bb2d1c81e8e639151f9044606e7a",
  "d8446584ba6dca1805ccff6877410cf6",
  "fa0cfc86688a88573085bb69934776bc",
  "a6b4aceada9612b009d58143aefe8ded",
];

let initPromise: Promise<void> | null = null;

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

export async function seedInitialDataIfEmpty() {
  if (!initPromise) {
    initPromise = (async () => {
      await ensureDefaultSettings();
      await db
        .delete(interviewItemsTable)
        .where(
          sql`md5(${interviewItemsTable.rawInvite}) IN (${sql.join(
            LEGACY_SAMPLE_HASHES.map((h) => sql`${h}`),
            sql`, `,
          )})`,
        );
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
