import { test } from "node:test";
import assert from "node:assert/strict";
import { group, duration, quiet } from "./time.ts";
test("Kolkata midnight grouping and countdown rounding", () => {
  const now = Date.parse("2031-05-19T18:30:00Z");
  assert.equal(group("2031-05-19T18:29:59Z", now), "Overdue");
  assert.equal(group(new Date(now).toISOString(), now), "Today");
  assert.equal(group(null, now), "Undated");
  assert.equal(duration(60001), "2 minutes");
  assert.equal(duration(86400000), "24 hours");
});
test("quiet hours wrap midnight", () => {
  assert(quiet(Date.parse("2031-05-19T18:30:00Z"), "23:00", "07:00"));
  assert(!quiet(Date.parse("2031-05-19T01:30:00Z"), "23:00", "07:00"));
});
import { first, type Item } from "./model.ts";
test("missing-fact focus follows assessment and interview priorities", () => {
  const item = {
    type: "assessment",
    missingFields: ["status", "link", "eventAt", "deadlineAt"],
  } as Item;
  assert.equal(first(item), "deadlineAt");
  item.type = "interview";
  assert.equal(first(item), "eventAt");
  item.missingFields = ["company", "status", "link"];
  assert.equal(first(item), "link");
});
