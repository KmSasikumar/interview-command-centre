import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const appSettingsTable = pgTable("app_settings", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  remindersEnabled: boolean("reminders_enabled").notNull().default(true),
  reminderHoursBefore: integer("reminder_hours_before").notNull().default(24),
  notificationCaptureEnabled: boolean("notification_capture_enabled")
    .notNull()
    .default(true),
  batterySaverEnabled: boolean("battery_saver_enabled")
    .notNull()
    .default(false),
  uploadOnMobileData: boolean("upload_on_mobile_data").notNull().default(false),
  quietHoursEnabled: boolean("quiet_hours_enabled").notNull().default(true),
  quietHoursStart: text("quiet_hours_start").notNull().default("23:00"),
  quietHoursEnd: text("quiet_hours_end").notNull().default("07:00"),
  batteryStatus: text("battery_status"),
  notificationAccessStatus: text("notification_access_status"),
  batteryOptimizationState: text("battery_optimization_state"),
  listenerConnectionState: text("listener_connection_state"),
  aiIngestStatus: text("ai_ingest_status").notNull().default("Held"),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  onboardingMode: text("onboarding_mode"),
  onboardingStep: integer("onboarding_step").notNull().default(1),
  observedFailure: boolean("observed_failure").notNull().default(false),
});

export const insertAppSettingsSchema = createInsertSchema(
  appSettingsTable,
).omit({ id: true });

export type InsertAppSettings = z.infer<typeof insertAppSettingsSchema>;
export type AppSettingsRow = typeof appSettingsTable.$inferSelect;
