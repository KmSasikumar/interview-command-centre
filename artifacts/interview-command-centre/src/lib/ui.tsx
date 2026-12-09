import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowLeft, Flag } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getListItemsQueryKey,
  getListNeedsReviewItemsQueryKey,
  getGetTimelineSummaryQueryKey,
  getGetItemQueryKey,
  getExportDataQueryKey,
  type InterviewItem,
} from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

export const CHANNELS = ["Gmail", "LinkedIn", "Indeed", "Internshala", "WhatsApp"];
export const TYPES = ["Interview", "Assessment"];
export const STATUSES = ["Scheduled", "Pending", "Done"];

export function isDone(status: string) {
  return status.toLowerCase() === "done";
}

export function itemDisplayMeta(it: Pick<InterviewItem, "company" | "role">) {
  const hasCompany = Boolean(it.company && it.company.trim());
  const hasRole = Boolean(it.role && it.role.trim());
  return {
    title: hasCompany ? it.company!.trim() : "Needs confirmation",
    subtitle: hasRole
      ? it.role!.trim()
      : hasCompany
        ? "Role needs confirmation"
        : "Edit to confirm company and role",
    needsIdentity: !hasCompany || !hasRole,
    hasCompany,
    hasRole,
  };
}

export function useInvalidateItems() {
  const qc = useQueryClient();
  return (id?: number) => {
    qc.invalidateQueries({ queryKey: getListItemsQueryKey() });
    qc.invalidateQueries({ queryKey: getListNeedsReviewItemsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetTimelineSummaryQueryKey() });
    qc.invalidateQueries({ queryKey: getExportDataQueryKey() });
    if (id != null) qc.invalidateQueries({ queryKey: getGetItemQueryKey(id) });
  };
}

export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

export function fmtDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export function countdown(iso: string | null, now: number) {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (isNaN(t)) return null;
  let diff = Math.round((t - now) / 60000);
  const past = diff < 0;
  diff = Math.abs(diff);
  const d = Math.floor(diff / 1440), h = Math.floor((diff % 1440) / 60), m = diff % 60;
  const s = d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
  return past ? `${s} ago` : `in ${s}`;
}

export function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function fromLocalInput(v: string) {
  return v ? new Date(v).toISOString() : null;
}

export function Shell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="min-h-[100dvh] w-full bg-background">
      <div className={cn("w-full min-h-[100dvh] relative pb-24 lg:pb-12", !wide && "max-w-3xl mx-auto")}>
        {children}
      </div>
    </div>
  );
}

export function BackBar({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 px-4 py-3.5 bg-background/90 backdrop-blur-md border-b border-border/60 mb-4">
      <Link href="/" data-testid="link-back" className="h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-colors">
        <ArrowLeft className="h-5 w-5" />
      </Link>
      <h1 className="flex-1 text-base font-semibold truncate">{title}</h1>
      {right}
    </header>
  );
}

export function Chip({ active, onClick, children, testId }: { active?: boolean; onClick?: () => void; children: ReactNode; testId?: string }) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={cn(
        "shrink-0 h-8 px-3.5 rounded-full text-[13px] font-medium border transition-all active:scale-95",
        active ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-card border-border text-foreground/80 hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

export function FlagBadge({ flag }: { flag: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[hsl(38_90%_92%)] text-[hsl(30_70%_30%)] px-2.5 py-0.5 text-[11px] font-semibold">
      <Flag className="h-3 w-3" /> {flag}
    </span>
  );
}

export function SourceTag({ source }: { source?: string | null }) {
  if (!source) return null;
  return (
    <span className={cn("font-mono-ui text-[10px] uppercase tracking-wider rounded px-1.5 py-0.5", source === "user" ? "bg-[hsl(168_45%_90%)] text-[hsl(168_60%_24%)]" : "bg-secondary text-secondary-foreground")}>
      {source}
    </span>
  );
}

export function Empty({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rise surface mx-4 mt-6 p-8 text-center flex flex-col items-center gap-3">
      <div className="h-14 w-14 rounded-2xl tonal grid place-items-center text-primary">{icon}</div>
      <h2 className="font-display text-xl">{title}</h2>
      <p className="text-sm text-muted-foreground max-w-[320px]">{body}</p>
      {action}
    </div>
  );
}

export function SkeletonCards({ n = 3 }: { n?: number }) {
  return (
    <div className="px-4 space-y-3 mt-4">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="surface p-4 space-y-3 animate-pulse">
          <div className="h-4 w-1/2 rounded bg-muted" />
          <div className="h-3 w-3/4 rounded bg-muted" />
          <div className="h-3 w-1/3 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

export function ErrorCard({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="surface mx-4 mt-6 p-6 text-center">
      <p className="font-semibold">Could not load this.</p>
      <p className="text-sm text-muted-foreground mt-1">Nothing was changed. Try again.</p>
      <button data-testid="button-retry" onClick={onRetry} className="mt-4 h-10 px-5 rounded-full bg-primary text-primary-foreground text-sm font-semibold">Retry</button>
    </div>
  );
}
