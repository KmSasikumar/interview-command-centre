import { test } from "node:test";
import assert from "node:assert/strict";
import { format, group, duration, quiet } from "./time.ts";
import {
  title,
  flag,
  first,
  message,
  labels,
  choices,
  dates,
  type Item,
} from "./model.ts";

test("format renders UTC instants in Asia/Kolkata", () => {
  // 18:30 UTC is exactly midnight IST the next day.
  assert.equal(format("2031-05-19T18:30:00.000Z"), "20 May 2031, 00:00 IST");
  assert.equal(format("2031-01-05T00:00:00.000Z"), "5 Jan 2031, 05:30 IST");
});

test("group buckets by IST calendar day before overdue", () => {
  const now = Date.parse("2031-05-19T12:30:00Z"); // 18:00 IST, 19 May
  assert.equal(group("2031-05-19T18:00:00Z", now), "Today"); // 23:30 IST
  // Earlier the same IST day is still "Today", not "Overdue".
  assert.equal(group("2031-05-19T00:00:00Z", now), "Today");
  assert.equal(group("2031-05-20T12:30:00Z", now), "20 May 2031");
  assert.equal(group("2031-05-18T12:30:00Z", now), "Overdue");
  assert.equal(group(null, now), "Undated");
});

test("duration rounds up to whole minutes and pluralises", () => {
  assert.equal(duration(0), "");
  assert.equal(duration(1), "1 minute");
  assert.equal(duration(60000), "1 minute");
  assert.equal(duration(61000), "2 minutes");
  assert.equal(duration(3600000), "1 hour");
  assert.equal(duration(3660000), "1 hour 1 minute");
  assert.equal(duration(5400000), "1 hour 30 minutes");
});

test("quiet hours are start-inclusive and end-exclusive in IST", () => {
  // 01:30 UTC = 07:00 IST (start), 03:30 UTC = 09:00 IST (end).
  assert.equal(quiet(Date.parse("2031-05-19T01:30:00Z"), "07:00", "09:00"), true);
  assert.equal(quiet(Date.parse("2031-05-19T03:30:00Z"), "07:00", "09:00"), false);
  assert.equal(quiet(Date.parse("2031-05-19T04:00:00Z"), "07:00", "09:00"), false);
  // Wrapped window ends at 07:00 IST sharp.
  assert.equal(quiet(Date.parse("2031-05-19T01:29:00Z"), "23:00", "07:00"), true);
  assert.equal(quiet(Date.parse("2031-05-19T01:30:00Z"), "23:00", "07:00"), false);
  // Equal start and end means never quiet.
  assert.equal(quiet(Date.parse("2031-05-19T03:30:00Z"), "09:00", "09:00"), false);
});

test("title capitalises the first letter only", () => {
  assert.equal(title("gmail"), "Gmail");
  assert.equal(title("a"), "A");
  assert.equal(title("eventAt"), "EventAt");
});

test("labels, choices and dates match the shared field contract", () => {
  assert.deepEqual(Object.keys(labels), [
    "company",
    "role",
    "eventAt",
    "deadlineAt",
    "channel",
    "type",
    "status",
    "link",
  ]);
  assert.equal(labels.eventAt, "Event time");
  assert.deepEqual(choices.status, [
    "applied",
    "invite",
    "scheduled",
    "done",
    "offer",
    "rejected",
  ]);
  assert.deepEqual(choices.channel, [
    "gmail",
    "linkedin",
    "indeed",
    "internshala",
    "whatsapp",
  ]);
  assert.deepEqual(choices.type, ["interview", "assessment", "screening"]);
  assert.deepEqual([...dates], ["eventAt", "deadlineAt"]);
});

test("flag prefers needs-confirmation over missing", () => {
  const uncertain = {
    missingFields: ["company"],
    evidence: { company: { uncertain: true } },
  } as unknown as Item;
  assert.equal(flag(uncertain, "company"), "Needs confirmation");
  const missing = {
    missingFields: ["company"],
    evidence: { company: { uncertain: false } },
  } as unknown as Item;
  assert.equal(flag(missing, "company"), "Missing");
  const complete = {
    missingFields: [],
    evidence: { company: { uncertain: false } },
  } as unknown as Item;
  assert.equal(flag(complete, "company"), "");
});

test("first returns undefined when nothing is missing; screening prefers event", () => {
  assert.equal(
    first({ type: "interview", missingFields: [] } as unknown as Item),
    undefined,
  );
  assert.equal(
    first({
      type: "screening",
      missingFields: ["deadlineAt", "eventAt"],
    } as unknown as Item),
    "eventAt",
  );
});

test("message passes through plain Errors only", () => {
  assert.equal(message(new Error("boom"), "fallback"), "boom");
  assert.equal(message(new TypeError("boom"), "fallback"), "fallback");
  assert.equal(message("boom", "fallback"), "fallback");
  assert.equal(message(null, "fallback"), "fallback");
});
