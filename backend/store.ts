import type { DatabaseSync } from "node:sqlite";
import { fields, enums, parse, type Field } from "./parser.ts";
const sqlName = (f: string) =>
  f.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase());
const choices = (values: readonly string[]) =>
  values.map((x) => "'" + x + "'").join(",");
const tables = [
  "items",
  "raw_pastes",
  "item_field_evidence",
  "prep_notes",
  "reminders",
];
const examples = [
  "Company: Violet Lantern Works. Role: QA Intern. Interview starts at 2031-04-18T15:00:00+05:30.",
  "Channel: Indeed. Company: Paper Comet Labs. Assessment submission deadline: 2031-05-20T18:00:00+05:30. Links: https://alpha.example/assessment and https://beta.example/assessment.",
  "Company: Indigo Teacup Studio. Role: Support Intern. Screening options: 2031-06-10T10:00:00+05:30 or 11 June 2031 at 10 AM.",
];
export function store(db: DatabaseSync, seed: boolean, clock: () => string) {
  const ref =
    "item_id INTEGER PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE";
  db.exec(`PRAGMA foreign_keys=ON;
 PRAGMA secure_delete=ON;
 CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,
 company TEXT CHECK(length(company) BETWEEN 1 AND 200),role TEXT CHECK(length(role) BETWEEN 1 AND 200),
 event_at TEXT,deadline_at TEXT,link TEXT CHECK(length(link) BETWEEN 1 AND 2048),
 ${Object.entries(enums)
   .map(([k, v]) => k + " TEXT CHECK(" + k + " IN (" + choices(v) + "))")
   .join(",")}) STRICT;
 CREATE TABLE IF NOT EXISTS raw_pastes(${ref},raw_text TEXT NOT NULL CHECK(length(raw_text) BETWEEN 1 AND 20000),created_at TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS item_field_evidence(item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
 field TEXT NOT NULL CHECK(field IN (${choices(fields)})),source TEXT CHECK(source IN ('parser','user')),
 uncertain INTEGER NOT NULL CHECK(uncertain IN (0,1)),candidates_json TEXT NOT NULL CHECK(json_type(candidates_json)='array'),PRIMARY KEY(item_id,field),CHECK(source IS NULL OR uncertain=0)) STRICT;
 CREATE TABLE IF NOT EXISTS prep_notes(${ref},body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),created_at TEXT NOT NULL,updated_at TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS reminders(${ref},remind_at TEXT NOT NULL,created_at TEXT NOT NULL) STRICT;
 CREATE INDEX IF NOT EXISTS timeline ON items((COALESCE(deadline_at,event_at) IS NULL),COALESCE(deadline_at,event_at),id);
 CREATE INDEX IF NOT EXISTS reminder_time ON reminders(remind_at,item_id);
 ${Object.keys(enums)
   .map(
     (k) => "CREATE INDEX IF NOT EXISTS filter_" + k + " ON items(" + k + ");",
   )
   .join("")}`);
  function transaction<T>(fn: () => T) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  function summary(row: Record<string, any>) {
    const { id, created_at: createdAt, updated_at: updatedAt } = row;
    const facts = Object.fromEntries(
      fields.map((f) => [f, row[sqlName(f)]]),
    ) as Record<Field, string | null>;
    const evidence = Object.fromEntries(
      db
        .prepare("SELECT * FROM item_field_evidence WHERE item_id=?")
        .all(id)
        .map((r) => [
          r.field,
          {
            source: r.source,
            uncertain: !!r.uncertain,
            candidates: JSON.parse(String(r.candidates_json)),
          },
        ]),
    );
    const timelineAt = facts.deadlineAt ?? facts.eventAt;
    const missingFields = fields.filter(
      (f) =>
        !facts[f] &&
        (evidence[f].uncertain ||
          (f === "deadlineAt"
            ? facts.type === "assessment"
            : f === "eventAt"
              ? !timelineAt && facts.type !== "assessment"
              : true)),
    );
    return {
      id,
      createdAt,
      updatedAt,
      ...facts,
      timelineAt,
      missingFields,
      evidence,
    };
  }
  const find = (id: number) =>
    db.prepare("SELECT * FROM items WHERE id=?").get(id);
  function detail(id: number) {
    return {
      ...summary(find(id)!),
      rawText: db
        .prepare("SELECT raw_text FROM raw_pastes WHERE item_id=?")
        .get(id)!.raw_text,
      prepNote:
        db.prepare("SELECT body FROM prep_notes WHERE item_id=?").get(id)
          ?.body ?? null,
    };
  }
  function finish(id: number, now: string) {
    const item = detail(id);
    db.prepare("DELETE FROM reminders WHERE item_id=?").run(id);
    if (
      item.deadlineAt &&
      item.deadlineAt > now &&
      !["done", "offer", "rejected"].includes(item.status ?? "")
    ) {
      db.prepare("INSERT INTO reminders VALUES(?,?,?)").run(
        id,
        new Date(Date.parse(item.deadlineAt) - 86400000).toISOString(),
        now,
      );
    }
    return item;
  }
  function create(raw: string, channel?: string | null) {
    const parsed = parse(raw, channel),
      now = clock();
    return transaction(() => {
      const id = Number(
        db
          .prepare(
            `INSERT INTO items(created_at,updated_at,${fields.map(sqlName)}) VALUES(?,?,${fields.map(() => "?")})`,
          )
          .run(now, now, ...fields.map((f) => parsed[f].value)).lastInsertRowid,
      );
      db.prepare("INSERT INTO raw_pastes VALUES(?,?,?)").run(id, raw, now);
      for (const f of fields) {
        const p = parsed[f];
        db.prepare("INSERT INTO item_field_evidence VALUES(?,?,?,?,?)").run(
          id,
          f,
          p.source,
          +p.uncertain,
          JSON.stringify(p.candidates),
        );
      }
      return finish(id, now);
    });
  }
  if (seed && !db.prepare("SELECT id FROM items LIMIT 1").get())
    examples.forEach((raw) => create(raw));
  return {
    find,
    detail,
    create,
    patch(id: number, changes: Record<string, string | null>) {
      return transaction(() => {
        const now = clock();
        db.prepare("UPDATE items SET updated_at=? WHERE id=?").run(now, id);
        for (const f of fields)
          if (Object.hasOwn(changes, f)) {
            const value = changes[f];
            db.prepare("UPDATE items SET " + sqlName(f) + "=? WHERE id=?").run(
              value,
              id,
            );
            db.prepare(
              "UPDATE item_field_evidence SET source=?,uncertain=0 WHERE item_id=? AND field=?",
            ).run(value ? "user" : null, id, f);
          }
        if (changes.prepNote)
          db.prepare(
            "INSERT INTO prep_notes VALUES(?,?,?,?) ON CONFLICT(item_id) DO UPDATE SET body=excluded.body,updated_at=excluded.updated_at",
          ).run(id, changes.prepNote, now, now);
        else if (changes.prepNote === null)
          db.prepare("DELETE FROM prep_notes WHERE item_id=?").run(id);
        return finish(id, now);
      });
    },
    list(q: Record<string, string>) {
      const keys = Object.keys(enums).filter((k) => q[k]);
      const where = keys.length
        ? " WHERE " + keys.map((k) => k + "=?").join(" AND ")
        : "";
      return db
        .prepare(
          "SELECT * FROM items" +
            where +
            " ORDER BY (COALESCE(deadline_at,event_at) IS NULL),COALESCE(deadline_at,event_at),id",
        )
        .all(...keys.map((k) => q[k]))
        .map(summary)
        .filter((x) => q.view !== "missing" || x.missingFields.length);
    },
    reminders() {
      const now = clock();
      return db
        .prepare(
          "SELECT item_id itemId,remind_at remindAt,deadline_at deadlineAt FROM reminders JOIN items ON items.id=item_id WHERE deadline_at>? ORDER BY remind_at,item_id",
        )
        .all(now)
        .map((r) => ({ ...r, due: String(r.remindAt) <= now }));
    },
    exportData: () =>
      Object.fromEntries(
        tables.map((t) => [t, db.prepare("SELECT * FROM " + t).all()]),
      ),
    remove: (id: number) => db.prepare("DELETE FROM items WHERE id=?").run(id),
    clear: () => db.exec("DELETE FROM items"),
  };
}
