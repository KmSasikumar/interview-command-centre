const options = {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
} as const;
const date = new Intl.DateTimeFormat("en-GB", options);
const time = new Intl.DateTimeFormat("en-GB", {
  timeZone: options.timeZone,
  hour: "2-digit",
  minute: "2-digit",
});
export const format = (s: string) =>
  date.format(Date.parse(s)) + ", " + time.format(Date.parse(s)) + " IST";
export function group(s: string | null, now: number) {
  if (!s) return "Undated";
  const day = date.format(Date.parse(s));
  return day === date.format(now)
    ? "Today"
    : Date.parse(s) < now
      ? "Overdue"
      : day;
}
export function duration(ms: number) {
  const minutes = Math.ceil(ms / 60000);
  const unit = (n: number, u: string) => n + " " + u + (n === 1 ? "" : "s");
  return [
    minutes >= 60 ? unit(Math.floor(minutes / 60), "hour") : "",
    minutes % 60 ? unit(minutes % 60, "minute") : "",
  ]
    .filter(Boolean)
    .join(" ");
}
export function quiet(now: number, start: string, end: string) {
  const t = time.format(now);
  return start > end ? t >= start || t < end : t >= start && t < end;
}
