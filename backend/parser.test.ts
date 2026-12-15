import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, validDate, validLink, fields } from "./parser.ts";

test("validLink accepts plain http(s) URLs and rejects unsafe shapes", () => {
  for (const ok of [
    "https://example.com/apply",
    "http://a.b",
    "HTTPS://EXAMPLE.COM/Path",
  ])
    assert.equal(validLink(ok), true, ok);
  for (const bad of [
    "ftp://example.com",
    "example.com",
    "https://",
    "https://example.com/a b",
    "https://example.com\\path",
    "https://user:pass@example.com",
    "https://example.com/" + "a".repeat(2100),
  ])
    assert.equal(validLink(bad), false, bad.slice(0, 60));
});

test("validDate requires canonical UTC ISO with millisecond precision", () => {
  assert.equal(validDate("2031-05-19T12:30:00.000Z"), true);
  assert.equal(validDate("2032-02-29T00:00:00.000Z"), true); // leap day
  for (const bad of [
    "2031-02-29T00:00:00.000Z", // not a leap year
    "2031-04-31T00:00:00.000Z",
    "2031-13-01T00:00:00.000Z",
    "2031-05-19T24:00:00.000Z",
    "2031-05-19T12:30:00Z", // missing milliseconds
    "2031-05-19T12:30:00.000+05:30", // not UTC-normalised
  ])
    assert.equal(validDate(bad), false, bad);
});

test("conflicting labelled values stay uncertain with both candidates", () => {
  const company = parse("Company: Acme. Company: Beta.").company;
  assert.equal(company.value, null);
  assert.equal(company.source, null);
  assert.equal(company.uncertain, true);
  assert.deepEqual(
    company.candidates.map((c) => c.value),
    ["Acme", "Beta"],
  );
  const status = parse("Status: Applied. Status: Offer.").status;
  assert.equal(status.value, null);
  assert.deepEqual(
    status.candidates.map((c) => c.value),
    ["applied", "offer"],
  );
});

test("labelled fields parse across separators; invalid enum values are ignored", () => {
  const facts = parse("Role: Dev; Company: Acme, Status: Invite");
  assert.equal(facts.role.value, "Dev");
  assert.equal(facts.company.value, "Acme");
  assert.equal(facts.status.value, "invite");
  assert.equal(facts.status.source, "parser");
  const bogus = parse("Type: banana. Channel: carrier-pigeon. Status: maybe");
  assert.equal(bogus.type.value, null);
  assert.equal(bogus.channel.value, null);
  assert.equal(bogus.status.value, null);
  assert.equal(bogus.type.candidates.length, 0);
});

test("spelled dates handle 12 AM/PM and 24h minutes, bare hour stays uncertain", () => {
  assert.equal(
    parse("Assessment deadline: 11 June 2031 at 12 PM UTC").deadlineAt.value,
    "2031-06-11T12:00:00.000Z",
  );
  assert.equal(
    parse("Interview starts at 11 June 2031 at 12 AM UTC").eventAt.value,
    "2031-06-11T00:00:00.000Z",
  );
  assert.equal(
    parse("Interview starts at 11 June 2031 at 10:30 Asia/Kolkata").eventAt
      .value,
    "2031-06-11T05:00:00.000Z",
  );
  const bare = parse("Interview starts at 11 June 2031 at 10 Asia/Kolkata");
  assert.equal(bare.eventAt.value, null);
  assert.equal(bare.eventAt.uncertain, true);
});

test("ISO offsets normalise to UTC; -00:00 and over-precise fractions stay uncertain", () => {
  assert.equal(
    parse("Interview starts at 2031-06-11 10:00+0530").eventAt.value,
    "2031-06-11T04:30:00.000Z",
  );
  for (const raw of [
    "Interview starts at 2031-06-11T10:00:00-00:00",
    "Interview at 2031-06-11T10:00:00.123456Z",
  ]) {
    const facts = parse(raw);
    assert.equal(facts.eventAt.value, null, raw);
    assert.equal(facts.eventAt.uncertain, true, raw);
  }
});

test("sent/received timestamps are ignored; submit-by and due mark deadlines", () => {
  const facts = parse(
    "Sent: 2031-05-01T10:00:00Z. Interview starts at 2031-06-01T10:00:00Z",
  );
  assert.equal(facts.eventAt.value, "2031-06-01T10:00:00.000Z");
  assert.equal(facts.eventAt.candidates.length, 1);
  assert.equal(parse("Received 2031-05-01T10:00:00Z").eventAt.value, null);
  assert.equal(
    parse("Please submit by 2031-06-01T10:00:00Z").deadlineAt.value,
    "2031-06-01T10:00:00.000Z",
  );
  assert.equal(
    parse("Due: 2031-06-01T10:00:00Z").deadlineAt.value,
    "2031-06-01T10:00:00.000Z",
  );
});

test("link punctuation is stripped; placeholders and overlong labels are dropped", () => {
  assert.equal(
    parse("See https://example.com/apply.").link.value,
    "https://example.com/apply",
  );
  assert.equal(
    parse("See (https://example.com/apply)").link.value,
    "https://example.com/apply",
  );
  const facts = parse("Company: TBD. Role: -");
  assert.equal(facts.company.value, null);
  assert.equal(facts.role.value, null);
  const overlong = parse("Company: " + "x".repeat(201) + ". Role: Dev");
  assert.equal(overlong.company.value, null);
  assert.equal(overlong.role.value, "Dev");
});

test("'your X is/has been ...' sets both type and status", () => {
  const done = parse("Your assessment is done.");
  assert.equal(done.type.value, "assessment");
  assert.equal(done.status.value, "done");
  const rejected = parse("Your screening has been rejected.");
  assert.equal(rejected.type.value, "screening");
  assert.equal(rejected.status.value, "rejected");
});

test("empty paste yields no facts; user channel overrides parser channel", () => {
  const empty = parse("unknown text with no facts");
  for (const f of fields) {
    assert.equal(empty[f].value, null, f);
    assert.equal(empty[f].uncertain, false, f);
  }
  const channel = parse("Channel: Indeed", "gmail").channel;
  assert.equal(channel.value, "gmail");
  assert.equal(channel.source, "user");
  assert.deepEqual(
    channel.candidates.map((c) => c.value),
    ["indeed"],
  );
});
