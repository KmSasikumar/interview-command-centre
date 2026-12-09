import { db, appSettingsTable } from "@workspace/db";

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
  await ensureDefaultSettings();
}
