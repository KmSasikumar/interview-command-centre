import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Settings, ClipboardPaste, CalendarX2, ChevronDown, BellRing, Clock, Hourglass, Inbox } from "lucide-react";
import { useListItems, useGetTimelineSummary, type InterviewItem } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { CHANNELS, TYPES, STATUSES, isDone, fmtDate, countdown, useNow, Shell, Chip, FlagBadge, Empty, SkeletonCards, ErrorCard } from "@/lib/ui";

type Group = "overdue" | "today" | "future" | "undated";

function groupOf(it: InterviewItem, now: number): Group {
  const iso = it.eventTime ?? it.deadline;
  if (!iso) return "undated";
  const d = new Date(iso);
  const n = new Date(now);
  if (d.toDateString() === n.toDateString()) return d.getTime() < now ? "overdue" : "today";
  return d.getTime() < now ? "overdue" : "future";
}

function ItemRow({ it, now, tone, i }: { it: InterviewItem; now: number; tone: Group | "done"; i: number }) {
  const when = it.eventTime ?? it.deadline;
  const cd = countdown(when, now);
  return (
    <Link
      href={`/items/${it.id}`}
      data-testid={`card-item-${it.id}`}
      style={{ animationDelay: `${i * 50}ms` }}
      className={cn(
        "rise block relative overflow-hidden rounded-[20px] p-4 pl-5 transition-all active:scale-[0.99] hover:-translate-y-0.5",
        tone === "overdue" && "bg-[hsl(356_70%_97%)] shadow-md ring-1 ring-[hsl(356_60%_88%)]",
        tone === "today" && "bg-[hsl(254_60%_95%)] shadow-sm",
        (tone === "future" || tone === "undated") && "surface",
        tone === "done" && "bg-muted/70 opacity-70",
      )}
    >
      {tone === "overdue" && <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-destructive" />}
      {tone === "today" && <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary" />}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold truncate" data-testid={`text-company-${it.id}`}>{it.company ?? <span className="text-muted-foreground italic font-normal">Company blank</span>}</p>
          <p className="text-sm text-muted-foreground truncate">{it.role ?? <span className="italic">Role blank</span>}</p>
        </div>
        {cd && (
          <span className={cn("shrink-0 font-mono-ui text-xs rounded-full px-2.5 py-1", tone === "overdue" ? "bg-destructive text-destructive-foreground" : tone === "today" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
            {cd}
          </span>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-medium">
        {[it.channel, it.type, it.status].map((v, k) => (
          <span key={k} className="rounded-full bg-card/80 border border-border px-2 py-0.5 text-foreground/75">{v ?? "—"}</span>
        ))}
      </div>
      <div className="mt-2.5 space-y-1 text-[13px]">
        {it.eventTime && <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary" /> Event · {fmtDate(it.eventTime)}</p>}
        {it.deadline && <p className="flex items-center gap-1.5"><Hourglass className="h-3.5 w-3.5 text-primary" /> Deadline · {fmtDate(it.deadline)}</p>}
      </div>
      {it.reminderStrip && (
        <p className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-[hsl(168_45%_92%)] text-[hsl(168_60%_22%)] px-3 py-1.5 text-xs font-medium">
          <BellRing className="h-3.5 w-3.5" /> {it.reminderStrip}
        </p>
      )}
      {it.missingFlags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">{it.missingFlags.map((f) => <FlagBadge key={f} flag={f} />)}</div>
      )}
    </Link>
  );
}

const LABELS: Record<Group, string> = { overdue: "Overdue", today: "Today", future: "Coming up", undated: "Undated" };

export default function Timeline() {
  const [channel, setChannel] = useState<string>();
  const [status, setStatus] = useState<string>();
  const [type, setType] = useState<string>();
  const [doneOpen, setDoneOpen] = useState(false);
  const now = useNow();
  const params = { channel, status, type };
  const { data: items, isLoading, isError, refetch } = useListItems(params);
  const { data: summary } = useGetTimelineSummary();

  const groups = useMemo(() => {
    const g: Record<Group | "done", InterviewItem[]> = { overdue: [], today: [], future: [], undated: [], done: [] };
    for (const it of items ?? []) g[isDone(it.status) ? "done" : groupOf(it, now)].push(it);
    const t = (x: InterviewItem) => new Date(x.eventTime ?? x.deadline ?? 0).getTime();
    (["overdue", "today", "future"] as const).forEach((k) => g[k].sort((a, b) => t(a) - t(b)));
    return g;
  }, [items, now]);

  const toggle = (cur: string | undefined, v: string, set: (x?: string) => void) => set(cur === v ? undefined : v);
  const filtered = !!(channel || status || type);
  let idx = 0;

  return (
    <Shell>
      <header className="sticky top-0 z-20 px-4 pt-4 pb-3 bg-background/85 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono-ui text-[10px] uppercase tracking-[0.2em] text-primary">Your timeline</p>
            <h1 className="font-display text-[22px] leading-tight">Interview Command Centre</h1>
          </div>
          <Link href="/settings" data-testid="link-settings" className="h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-colors">
            <Settings className="h-5 w-5" />
          </Link>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Link href="/needs-date" data-testid="link-needs-date" className="inline-flex items-center gap-2 h-9 pl-3 pr-1.5 rounded-full bg-[hsl(38_90%_92%)] text-[hsl(30_70%_28%)] text-sm font-semibold transition active:scale-95">
            <CalendarX2 className="h-4 w-4" /> Needs a date
            <span className="min-w-6 h-6 px-1.5 rounded-full bg-card grid place-items-center text-xs font-mono-ui" data-testid="text-needs-count">{summary ? summary.needsReviewCount : "·"}</span>
          </Link>
          {summary && (
            <span className="text-xs text-muted-foreground">{summary.overdueCount} overdue · {summary.todayCount} today · {summary.upcomingCount} ahead</span>
          )}
        </div>
        <div className="mt-3 -mx-4 px-4 flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {CHANNELS.map((c) => <Chip key={c} testId={`chip-channel-${c}`} active={channel === c} onClick={() => toggle(channel, c, setChannel)}>{c}</Chip>)}
        </div>
        <div className="mt-1.5 -mx-4 px-4 flex gap-1.5 overflow-x-auto pb-1">
          {STATUSES.map((s) => <Chip key={s} testId={`chip-status-${s}`} active={status === s} onClick={() => toggle(status, s, setStatus)}>{s}</Chip>)}
          <span className="w-px bg-border mx-1 shrink-0" />
          {TYPES.map((t) => <Chip key={t} testId={`chip-type-${t}`} active={type === t} onClick={() => toggle(type, t, setType)}>{t}</Chip>)}
        </div>
      </header>

      {isLoading ? <SkeletonCards n={4} /> : isError ? <ErrorCard onRetry={() => refetch()} /> : (items ?? []).length === 0 ? (
        <Empty
          icon={<Inbox className="h-7 w-7" />}
          title={filtered ? "Nothing matches" : "A quiet timeline"}
          body={filtered ? "No items fit these filters. Clear a chip to see more." : "Paste an invite and it lands here, with anything missing clearly flagged."}
          action={!filtered ? <Link href="/paste" data-testid="link-empty-paste" className="mt-2 h-10 px-5 rounded-full bg-primary text-primary-foreground text-sm font-semibold inline-flex items-center">Paste your first invite</Link> : undefined}
        />
      ) : (
        <div className="px-4 space-y-6 mt-2">
          {(["overdue", "today", "future", "undated"] as const).map((g) => groups[g].length > 0 && (
            <section key={g} data-testid={`group-${g}`}>
              <h2 className={cn("mb-2 px-1 text-xs font-bold uppercase tracking-[0.14em]", g === "overdue" ? "text-destructive" : g === "today" ? "text-primary" : "text-muted-foreground")}>
                {LABELS[g]} <span className="font-mono-ui font-normal">· {groups[g].length}</span>
              </h2>
              <div className="space-y-2.5">{groups[g].map((it) => <ItemRow key={it.id} it={it} now={now} tone={g} i={idx++} />)}</div>
            </section>
          ))}
          {groups.done.length > 0 && (
            <section>
              <button data-testid="button-toggle-done" onClick={() => setDoneOpen(!doneOpen)} className="w-full flex items-center justify-between px-4 h-11 rounded-2xl bg-muted/70 text-muted-foreground text-sm font-semibold">
                Done · {groups.done.length}
                <ChevronDown className={cn("h-4 w-4 transition-transform", doneOpen && "rotate-180")} />
              </button>
              {doneOpen && <div className="space-y-2.5 mt-2.5">{groups.done.map((it, i) => <ItemRow key={it.id} it={it} now={now} tone="done" i={i} />)}</div>}
            </section>
          )}
        </div>
      )}

      <div className="fixed bottom-5 left-0 right-0 flex justify-center pointer-events-none z-30">
        <div className="w-full max-w-[460px] flex justify-end px-5">
          <Link href="/paste" data-testid="button-paste-invite" className="pointer-events-auto pop inline-flex items-center gap-2 h-14 px-6 rounded-2xl bg-primary text-primary-foreground font-semibold shadow-xl transition active:scale-95 hover:-translate-y-0.5">
            <ClipboardPaste className="h-5 w-5" /> Paste invite
          </Link>
        </div>
      </div>
    </Shell>
  );
}
