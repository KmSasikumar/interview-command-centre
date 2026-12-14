export const enums = {
  status: ["applied", "invite", "scheduled", "done", "offer", "rejected"],
  channel: ["gmail", "linkedin", "indeed", "internshala", "whatsapp"],
  type: ["interview", "assessment", "screening"],
};
export const fields = [
  "company",
  "role",
  "eventAt",
  "deadlineAt",
  "link",
  "status",
  "channel",
  "type",
] as const;
export type Field = (typeof fields)[number];
type Candidate = { text: string; value: string | null };
type Fact = {
  value: string | null;
  source: "parser" | "user" | null;
  uncertain: boolean;
  candidates: Candidate[];
};
export function validLink(s: string) {
  if (!/^https?:\/\/[^/]/i.test(s) || /[\s\\]/.test(s) || [...s].length > 2048)
    return false;
  try {
    const url = new URL(s);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}
export function validDate(s: string) {
  return (
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString() === s
  );
}
const months =
  "january february march april may june july august september october november december".split(
    " ",
  );
const datePattern = new RegExp(
  String.raw`\b(?:\d{4}-\d\d-\d\d(?:[T ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:?\d\d)?)?|(?:\d{1,2}\s+(?:${months.join("|")})\s+\d{4}|(?:mon|tues|wednes|thurs|fri|satur|sun)day)(?:\s+(?:at\s+)?\d{1,2}(?::\d\d)?(?:\s*[ap]m)?(?:\s*(?:Asia/Kolkata|UTC|[+-]\d\d:?\d\d|IST|PST|EST|CST))?)?)\b`,
  "gi",
);
function normalize(text: string) {
  let iso = text;
  const spelled =
    /^(\d+) (\w+) (\d{4}) (?:at )?(\d+)(?::(\d\d))?\s*(am|pm)?\s*(UTC|Asia\/Kolkata|[+-]\d\d:?\d\d)$/i.exec(
      text,
    );
  if (spelled) {
    const [, d, m, y, h, min, ap, z] = spelled;
    if (ap ? +h < 1 || +h > 12 : !min) return null;
    const hour = ap ? (+h % 12) + (/pm/i.test(ap) ? 12 : 0) : +h;
    const pad = (n: number) => String(n).padStart(2, "0");
    iso =
      y +
      "-" +
      pad(months.indexOf(m.toLowerCase()) + 1) +
      "-" +
      pad(+d) +
      "T" +
      pad(hour) +
      ":" +
      (min || "00") +
      (/utc/i.test(z) ? "Z" : /asia/i.test(z) ? "+05:30" : z);
  }
  const match =
    /^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d)(?::(\d\d)(?:\.(\d{1,3}))?)?(Z|[+-]\d\d:?\d\d)$/i.exec(
      iso,
    );
  if (!match || /-00:?00$/.test(iso)) return null;
  const [, day, time, sec = "00", ms = "", zone] = match;
  const local = day + "T" + time + ":" + sec + "." + ms.padEnd(3, "0");
  if (!validDate(local + "Z")) return null;
  const n = Date.parse(local + zone);
  if (!Number.isFinite(n)) return null;
  const result = new Date(n).toISOString();
  return validDate(result) ? result : null;
}
export function parse(raw: string, channel?: string | null) {
  const facts = Object.fromEntries(
    fields.map((f) => [
      f,
      { value: null, source: null, uncertain: false, candidates: [] },
    ]),
  ) as unknown as Record<Field, Fact>;
  function add(f: Field, text: string, value: string | null) {
    const list = facts[f].candidates;
    if (!list.some((c) => (value ? c.value === value : c.text === text)))
      list.push({ text, value });
  }
  const masked = raw.replace(/https?:\/\/[^\s<>"']+/gi, (s) => {
    const url = s.replace(/[.,;!?)]+$/, "");
    if (validLink(url)) add("link", url, url);
    return " ".repeat(url.length) + s.slice(url.length);
  });
  for (const m of masked.matchAll(
    /(?:^|[.;\n,])\s*(company|role|type|channel|status)[ \t]*:[ \t]*([^;,\r\n]+?)(?=\.(?:\s|$)|[;,\r\n]|$)/gi,
  )) {
    const field = m[1].toLowerCase() as keyof typeof enums | "company" | "role";
    const text = m[2].trim();
    if (
      !text ||
      /^(?:unknown|missing|n\/a|none|tbd|not provided|null|[-?]+)$/i.test(text)
    )
      continue;
    if (field === "company" || field === "role") {
      if ([...text].length <= 200) add(field, text, text);
    } else if (enums[field].includes(text.toLowerCase()))
      add(field, text, text.toLowerCase());
  }
  for (const m of masked.matchAll(
    /(?:^|[.;\n])\s*(interview|assessment|screening)(?=\s+(?:starts?|options|submission|deadline|scheduled|at|on|time)\b|:)/gi,
  ))
    add("type", m[1], m[1].toLowerCase());
  for (const m of masked.matchAll(
    /\byour (interview|assessment|screening) (?:is|has been) (scheduled|done|rejected)(?=[.,;\s]|$)/gi,
  )) {
    add("type", m[1], m[1].toLowerCase());
    add("status", m[2], m[2].toLowerCase());
  }
  for (const m of masked.matchAll(datePattern)) {
    const text = m[0];
    const prefix = masked
      .slice(0, m.index)
      .split(/[;\n]|\.(?!\d)/)
      .pop()!;
    const cue = prefix
      .match(
        /\b(?:sent|received|timestamp|deadline|due|submit by|interview|screening|event|starts?|assessment time)\b/gi,
      )
      ?.at(-1);
    if (cue && /sent|received|timestamp/i.test(cue)) continue;
    if (cue)
      add(
        /deadline|due|submit/i.test(cue) ? "deadlineAt" : "eventAt",
        text,
        normalize(text),
      );
    else if (/^(mon|tues|wednes|thurs|fri|satur|sun)day/i.test(text))
      add("eventAt", text, null);
    else {
      add("eventAt", text, null);
      add("deadlineAt", text, null);
    }
  }
  for (const f of fields) {
    const fact = facts[f];
    if (f === "type" || f === "status")
      fact.candidates.sort((a, b) => raw.indexOf(a.text) - raw.indexOf(b.text));
    fact.value = fact.candidates.length === 1 ? fact.candidates[0].value : null;
    fact.uncertain = !fact.value && fact.candidates.length > 0;
    if (fact.value) fact.source = "parser";
  }
  if (channel)
    Object.assign(facts.channel, {
      value: channel,
      source: "user",
      uncertain: false,
    });
  return facts;
}
