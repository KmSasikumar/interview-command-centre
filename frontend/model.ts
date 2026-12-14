export const choices = {
  channel: ["gmail", "linkedin", "indeed", "internshala", "whatsapp"],
  status: ["applied", "invite", "scheduled", "done", "offer", "rejected"],
  type: ["interview", "assessment", "screening"],
};
export const labels = {
  company: "Company",
  role: "Role",
  eventAt: "Event time",
  deadlineAt: "Deadline",
  channel: "Channel",
  type: "Type",
  status: "Status",
  link: "Link",
};
export type Field = keyof typeof labels;
export type Item = Record<Field, string | null> & {
  id: number;
  timelineAt: string | null;
  missingFields: Field[];
  evidence: Record<
    Field,
    {
      source: string | null;
      uncertain: boolean;
      candidates: { text: string; value: string | null }[];
    }
  >;
};
export type Detail = Item & { rawText: string; prepNote: string | null };
export type Reminder = { itemId: number; deadlineAt: string; due: boolean };
export const title = (s: string) => s[0].toUpperCase() + s.slice(1);
export const dates = ["eventAt", "deadlineAt"] as const;
export function first(item: Item) {
  const order: Field[] = [
    ...(item.type === "assessment" ? [...dates].reverse() : dates),
    "link",
    "company",
    "role",
    "type",
    "channel",
    "status",
  ];
  return order.find((f) => item.missingFields.includes(f));
}
export const flag = (i: Item, f: Field) =>
  i.evidence[f].uncertain
    ? "Needs confirmation"
    : i.missingFields.includes(f)
      ? "Missing"
      : "";
export async function api(path: string, method = "GET", body?: object) {
  const res = await fetch("/api/" + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: JSON.stringify(body),
  });
  if (res.status === 204) return;
  const result = await res.json();
  if (!res.ok) throw new Error(result.error.message);
  return result;
}
export const message = (err: unknown, fallback: string) =>
  err instanceof Error && err.constructor === Error ? err.message : fallback;
