import {
  pgTable,
  serial,
  text,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export interface LinkCandidateRecord {
  url: string;
  label: string;
  excerpt: string;
  order: number;
}

export interface CandidateExcerptRecord {
  field: string;
  text: string;
  order: number;
}

export interface FieldSourcesRecord {
  company?: string | null;
  role?: string | null;
  eventTime?: string | null;
  deadline?: string | null;
  selectedLink?: string | null;
  channel?: string | null;
  type?: string | null;
  status?: string | null;
}

export const interviewItemsTable = pgTable("interview_items", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  company: text("company"),
  role: text("role"),
  channel: text("channel"),
  type: text("type"),
  status: text("status").notNull().default("scheduled"),
  eventTime: timestamp("event_time", { withTimezone: true }),
  deadline: timestamp("deadline", { withTimezone: true }),
  selectedLink: text("selected_link"),
  missingFlags: jsonb("missing_flags").$type<string[]>().notNull().default([]),
  fieldSources: jsonb("field_sources")
    .$type<FieldSourcesRecord>()
    .notNull()
    .default({}),
  linkCandidates: jsonb("link_candidates")
    .$type<LinkCandidateRecord[]>()
    .notNull()
    .default([]),
  excerpts: jsonb("excerpts")
    .$type<CandidateExcerptRecord[]>()
    .notNull()
    .default([]),
  rawInvite: text("raw_invite").notNull(),
  prepNote: text("prep_note").notNull().default(""),
  reminderStrip: text("reminder_strip"),
  reminderDismissedAt: timestamp("reminder_dismissed_at", { withTimezone: true }),
  importReason: text("import_reason")
    .notNull()
    .default("Imported from manual paste"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertInterviewItemSchema = createInsertSchema(
  interviewItemsTable,
).omit({ id: true, createdAt: true, updatedAt: true });

export type InsertInterviewItem = z.infer<typeof insertInterviewItemSchema>;
export type InterviewItemRow = typeof interviewItemsTable.$inferSelect;
