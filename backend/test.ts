import { test } from "node:test";
import assert from "node:assert/strict";
import request from "./client.ts";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "./app.ts";
import { parse } from "./parser.ts";

const now = "2031-05-19T12:30:00.000Z";
function setup(seed = false) {
  const db = new DatabaseSync(":memory:");
  const api = request(createApp(db, seed, () => now));
  const add = async (rawText: string) =>
    (await api.post("/api/items").send({ rawText }).expect(201)).body.item;
  return { api, add, db };
}
test("fictional examples and 24h boundary", async () => {
  const { api } = setup(true);
  const [a, b, c] = (await api.get("/api/items").run()).body.items;
  assert.deepEqual(
    [a.company, a.role, a.type, a.eventAt],
    [
      "Violet Lantern Works",
      "QA Intern",
      "interview",
      "2031-04-18T09:30:00.000Z",
    ],
  );
  assert.equal(a.rawText, undefined);
  assert.deepEqual(
    [b.channel, b.type, b.link, b.deadlineAt],
    ["indeed", "assessment", null, "2031-05-20T12:30:00.000Z"],
  );
  assert.equal(b.evidence.link.candidates.length, 2);
  assert(!b.missingFields.includes("eventAt"));
  assert.deepEqual(
    c.evidence.eventAt.candidates.map((x: any) => x.value),
    ["2031-06-10T04:30:00.000Z", null],
  );
  assert.equal(c.eventAt, null);
  assert.deepEqual((await api.get("/api/reminders").run()).body.reminders, [
    { itemId: b.id, deadlineAt: b.deadlineAt, remindAt: now, due: true },
  ]);
  await api.patch("/api/items/2").send({ status: "done" }).expect(200);
  assert.deepEqual((await api.get("/api/reminders").run()).body.reminders, []);
});
test("Friday stays missing after manual time, immutable raw evidence and cascading delete", async () => {
  const { api, add, db } = setup();
  const rawText = "  Friday 3 PM\r\n";
  const item = await add(rawText);
  assert.equal(item.timelineAt, null);
  assert.deepEqual(item.evidence.eventAt.candidates, [
    { text: "Friday 3 PM", value: null },
  ]);
  const path = "/api/items/1";
  await api.patch(path).send({ eventAt: now, prepNote: " note " }).expect(200);
  const x = (await api.get(path).run()).body.item;
  assert.deepEqual(
    [x.rawText, x.prepNote, x.status, x.link, x.evidence.eventAt.source],
    [rawText, "note", null, null, "user"],
  );
  assert.equal(x.evidence.eventAt.candidates.length, 1);
  assert(
    (
      await api.get("/api/items?view=missing").run()
    ).body.items[0].missingFields.includes("link"),
  );
  await api.patch(path).send({ prepNote: null, eventAt: null }).expect(200);
  await api.delete(path).expect(204);
  await api.get(path).expect(404);
  for (const t of [
    "raw_pastes",
    "item_field_evidence",
    "prep_notes",
    "reminders",
  ])
    assert.equal(db.prepare("SELECT * FROM " + t).all().length, 0);
});
test("deadline precedence, ties, undated and combined filters", async () => {
  const { api, add } = setup();
  await add("unknown");
  await add(
    "Interview starts at 2031-05-01T00:00:00Z. Deadline: 2031-06-01T00:00:00Z",
  );
  for (let i = 0; i < 2; i++)
    await add("Channel: Gmail. Interview starts at " + now);
  assert.deepEqual(
    (await api.get("/api/items").run()).body.items.map((x: any) => x.id),
    [3, 4, 2, 1],
  );
  assert.equal(
    (await api.get("/api/items?channel=gmail&type=assessment").run()).body.items
      .length,
    0,
  );
});
test("validation before existence and exact errors", async () => {
  const { api, add } = setup();
  for (const rawText of [" ", "a\0", "💡".repeat(20001)])
    await api.post("/api/items").send({ rawText }).expect(400);
  await add("💡".repeat(20000));
  for (const body of [
    {},
    { link: "https://u:p@example.org" },
    { eventAt: "2031-02-29T00:00:00.000Z" },
    { status: "yes" },
    { rawText: "x" },
  ])
    await api.patch("/api/items/9").send(body).expect(400);
  await api.get("/api/items?type=assessment&type=interview").expect(400);
  await api.post("/api/items").send("x").expect(415);
  await api
    .post("/api/items")
    .type("json")
    .send("{")
    .expect(400, {
      error: {
        code: "INVALID_JSON",
        message: "Request body is not valid JSON.",
        field: null,
      },
    });
  await api
    .post("/api/items")
    .send({ rawText: "x".repeat(262144) })
    .expect(413);
});
test("no inference from subject, sender, invalid date or request", () => {
  const p = parse(
    "Subject: Interview\nPlease schedule via test@gmail.com. Event time: 2031-02-29T10:00:00Z",
  );
  for (const v of Object.values(p)) assert.equal(v.value, null);
  assert(p.eventAt.uncertain);
});
test("explicit channels and spelled time", () => {
  for (const c of ["gmail", "linkedin", "indeed", "internshala", "whatsapp"])
    assert.equal(parse("Channel: " + c).channel.value, c);
  assert.equal(
    parse("Interview starts at 11 June 2031 at 10 AM Asia/Kolkata").eventAt
      .value,
    "2031-06-11T04:30:00.000Z",
  );
});
test("candidate confirmation, user override, complete item and export deletion", async () => {
  const { api } = setup();
  const rawText =
    "Channel: Indeed. Company: Paper Comet Labs. Role: QA Intern. Type: Assessment. Status: Invite. Deadline: 2031-05-20T18:00:00+05:30. Links: https://alpha.example/assessment and https://beta.example/assessment.";
  const { item } = (
    await api.post("/api/items").send({ rawText, channel: "gmail" }).expect(201)
  ).body;
  assert.equal(item.channel, "gmail");
  assert.equal(item.evidence.channel.source, "user");
  assert.equal(item.evidence.channel.candidates[0].value, "indeed");
  assert.equal(item.status, "invite");
  const link = item.evidence.link.candidates[1].value;
  const updated = (
    await api.patch("/api/items/1").send({ link, prepNote: "note" }).expect(200)
  ).body.item;
  assert.equal(updated.evidence.link.source, "user");
  assert.equal(updated.evidence.link.uncertain, false);
  assert.equal(updated.evidence.link.candidates.length, 2);
  assert.deepEqual(
    (await api.get("/api/items?view=missing").run()).body.items,
    [],
  );
  const data = (await api.get("/api/export").run()).body;
  assert.equal(data.raw_pastes[0].raw_text, rawText);
  assert.equal(data.item_field_evidence.length, 8);
  assert.equal(data.prep_notes.length, 1);
  assert.equal(data.reminders.length, 1);
  await api.delete("/api/data").expect(204);
  for (const rows of Object.values((await api.get("/api/export").run()).body))
    assert.deepEqual(rows, []);
});
test("reminders follow deadline edits, expiry and status changes", async () => {
  const { api, add } = setup();
  await add("unknown");
  for (const [change, due] of [
    [{ deadlineAt: "2031-05-20T12:30:00.001Z" }, false],
    [{ deadlineAt: "2031-05-19T12:30:00.001Z" }, true],
    [{ status: "offer" }, null],
    [{ status: null }, true],
    [{ deadlineAt: now }, null],
    [{ deadlineAt: null }, null],
  ]) {
    await api.patch("/api/items/1").send(change).expect(200);
    const rows = (await api.get("/api/reminders").run()).body.reminders;
    assert.deepEqual(
      rows.map((r: { due: boolean }) => r.due),
      due === null ? [] : [due],
    );
  }
});
test("reject invalid requests before mutation, use alphabetical field order", async () => {
  const { api, add } = setup();
  await add("unknown");
  await api
    .patch("/api/items/1")
    .send({ role: "ok", status: "bad", company: "" })
    .expect(400, {
      error: {
        code: "INVALID_INPUT",
        message: "Request input is invalid.",
        field: "company",
      },
    });
  assert.equal((await api.get("/api/items/1").run()).body.item.role, null);
  await api.delete("/api/items/1").send({}).expect(400);
  await api.get("/api/items/0").expect(400);
  await api.get("/api/bogus").expect(404);
  await api.get("/api/reminders?view=missing").expect(400);
});
test("ambiguous time purpose, duplicate links and unsafe links", () => {
  const p = parse(
    "2031-05-20T12:30:00Z https://alpha.example https://alpha.example https://u:p@beta.example",
  );
  assert(p.eventAt.uncertain && p.deadlineAt.uncertain);
  assert.equal(p.link.value, "https://alpha.example");
  assert.equal(p.link.candidates.length, 1);
});
test("blank labels and placeholders cannot consume other fields", () => {
  const facts = parse(
    "Company:\nRole: QA Intern\nStatus: Scheduled\nChannel: LinkedIn",
  );
  assert.equal(facts.company.value, null);
  assert.equal(facts.role.value, "QA Intern");
  assert.equal(parse("Company: Unknown. Role: N/A.").role.value, null);
});
test("event and deadline coexist and explicit status can be corrected", () => {
  const facts = parse(
    "Interview starts at 2031-05-01T10:00:00Z. Submission deadline: 2031-05-02T10:00:00Z. Your interview is scheduled.",
  );
  assert.equal(facts.eventAt.value, "2031-05-01T10:00:00.000Z");
  assert.equal(facts.deadlineAt.value, "2031-05-02T10:00:00.000Z");
  assert.equal(facts.status.value, "scheduled");
});
test("competing ISO times retain their purpose across fractional seconds", () => {
  const p = parse(
    "Interview options: 2031-05-20T12:30:00.000Z or 2031-05-21T12:30:00.000Z",
  );
  assert(p.eventAt.uncertain);
  assert.equal(p.eventAt.candidates[1].value, "2031-05-21T12:30:00.000Z");
  assert(!p.deadlineAt.uncertain);
});
test("seeding skips a populated database and default is empty", async () => {
  const { db, add, api } = setup();
  assert.deepEqual((await api.get("/api/items").run()).body.items, []);
  await add("Friday 3 PM");
  createApp(db, true, () => now);
  assert.equal((await api.get("/api/items").run()).body.items.length, 1);
});
