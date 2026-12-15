import { test } from "node:test";
import assert from "node:assert/strict";
import request from "./client.ts";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "./app.ts";

const now = "2031-05-19T12:30:00.000Z";
function setup(seed = false) {
  const db = new DatabaseSync(":memory:");
  const api = request(createApp(db, seed, () => now));
  const add = async (rawText: string) =>
    (await api.post("/api/items").send({ rawText }).expect(201)).body.item;
  return { api, add, db };
}

test("config reports demo mode only when seeded", async () => {
  assert.deepEqual((await setup().api.get("/api/config").run()).body, {
    demo: false,
  });
  assert.deepEqual((await setup(true).api.get("/api/config").run()).body, {
    demo: true,
  });
});

test("POST rejects extra fields, wrong-case channel and non-object bodies", async () => {
  const { api } = setup();
  await api
    .post("/api/items")
    .send({ rawText: "hi", company: "x" })
    .expect(400, {
      error: {
        code: "INVALID_INPUT",
        message: "Request input is invalid.",
        field: "company",
      },
    });
  const badChannel = await api
    .post("/api/items")
    .send({ rawText: "hi", channel: "Gmail" })
    .run();
  assert.equal(badChannel.status, 400);
  assert.equal(badChannel.body.error.field, "channel");
  await api.post("/api/items").send([]).expect(400);
  await api.post("/api/items").type("json").send("null").expect(400);
  // A null channel is explicitly allowed and stays missing.
  const created = await api
    .post("/api/items")
    .send({ rawText: "hi", channel: null })
    .expect(201);
  assert.equal(created.body.item.channel, null);
});

test("malformed ids are 400, well-formed missing ids are 404", async () => {
  const { api } = setup();
  for (const id of ["01", "abc", "99999999999999999999"]) {
    const res = await api.get("/api/items/" + id).run();
    assert.equal(res.status, 400, id);
    assert.equal(res.body.error.field, "id", id);
  }
  await api.patch("/api/items/99").send({ status: "done" }).expect(404, {
    error: {
      code: "ITEM_NOT_FOUND",
      message: "Item not found.",
      field: null,
    },
  });
});

test("query validation: unknown keys and bad values rejected, view=all allowed", async () => {
  const { api } = setup();
  const unknown = await api.get("/api/items?foo=bar").run();
  assert.equal(unknown.status, 400);
  assert.equal(unknown.body.error.field, "foo");
  const badValue = await api.get("/api/items?status=banana").run();
  assert.equal(badValue.status, 400);
  assert.equal(badValue.body.error.field, "status");
  await api.get("/api/config?x=1").expect(400);
  await api.get("/api/items?view=all").expect(200);
  await api.get("/api/items/").expect(200); // trailing slash tolerated
});

test("PATCH trims text, enforces length bounds and rejects credential links", async () => {
  const { api, add } = setup();
  await add("Company: Acme. Role: Dev");
  const trimmed = await api
    .patch("/api/items/1")
    .send({ company: "  Beta  " })
    .expect(200);
  assert.equal(trimmed.body.item.company, "Beta");
  await api
    .patch("/api/items/1")
    .send({ company: "x".repeat(200) })
    .expect(200);
  const tooLong = await api
    .patch("/api/items/1")
    .send({ company: "x".repeat(201) })
    .run();
  assert.equal(tooLong.status, 400);
  assert.equal(tooLong.body.error.field, "company");
  await api
    .patch("/api/items/1")
    .send({ prepNote: "x".repeat(2000) })
    .expect(200);
  await api
    .patch("/api/items/1")
    .send({ prepNote: "x".repeat(2001) })
    .expect(400);
  await api
    .patch("/api/items/1")
    .send({ link: "https://u:p@example.org" })
    .expect(400);
  const cleared = await api
    .patch("/api/items/1")
    .send({ status: null })
    .expect(200);
  assert.equal(cleared.body.item.status, null);
});

test("bodies on GET and unknown routes fail with exact errors", async () => {
  const { api } = setup();
  await api.get("/api/items").send({}).expect(400);
  await api.delete("/api/items").expect(404, {
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "API route not found.",
      field: null,
    },
  });
  assert.deepEqual((await api.get("/api/reminders").run()).body, {
    reminders: [],
  });
  assert.deepEqual(Object.keys((await api.get("/api/export").run()).body), [
    "items",
    "raw_pastes",
    "item_field_evidence",
    "prep_notes",
    "reminders",
  ]);
});

test("missingFields follow type: assessments need a deadline, interviews an event", async () => {
  const { add } = setup();
  const assessment = await add("Type: Assessment. Company: Acme");
  assert.deepEqual(assessment.missingFields, [
    "role",
    "deadlineAt",
    "link",
    "status",
    "channel",
  ]);
  const interview = await add("Type: Interview. Company: Acme");
  assert.deepEqual(interview.missingFields, [
    "role",
    "eventAt",
    "link",
    "status",
    "channel",
  ]);
  const dated = await add("Company: Acme. Deadline: 2031-06-01T10:00:00Z");
  assert.equal(dated.timelineAt, "2031-06-01T10:00:00.000Z");
  assert.ok(!dated.missingFields.includes("eventAt"));
  assert.ok(!dated.missingFields.includes("deadlineAt"));
});
