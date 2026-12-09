import { db, appSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function ensureUserSettings(userId: string) {
  const existing = await db
    .select()
    .from(appSettingsTable)
    .where(eq(appSettingsTable.userId, userId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const [created] = await db
    .insert(appSettingsTable)
    .values({
      userId,
      remindersEnabled: true,
      reminderHoursBefore: 24,
      notificationCaptureEnabled: true,
      batterySaverEnabled: false,
      uploadOnMobileData: false,
      quietHoursEnabled: false,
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
    .onConflictDoNothing()
    .returning();

  if (created) return created;

  const [refetched] = await db
    .select()
    .from(appSettingsTable)
    .where(eq(appSettingsTable.userId, userId))
    .limit(1);

  return refetched;
}
