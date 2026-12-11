import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Settings, ClipboardPaste, CalendarX2, ChevronDown, Bell, BellRing, Clock, Hourglass, Inbox, ShieldCheck, X } from "lucide-react";
import { useListItems, getListItemsQueryKey, useUpdateItem, type InterviewItem } from "@workspace/api-client-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useDemo } from "@/lib/demo-context";
import { cn } from "@/lib/utils";
import { CHANNELS, TYPES, STATUSES, isDone, itemDisplayMeta, fmtDate, countdown, useNow, Chip, FlagBadge, Empty, SkeletonCards, ErrorCard, useInvalidateItems } from "@/lib/ui";
import { ItemDetailContent } from "@/components/item-detail-panel";

type Group = "overdue" | "today" | "future" | "undated";

function groupOf(it: InterviewItem, now: number): Group {
  const iso = it.eventTime ?? it.deadline;
  if (!iso) return "undated";
  const d = new Date(iso);
  const n = new Date(now);
  if (d.toDateString() === n.toDateString()) return d.getTime() < now ? "overdue" : "today";
  return d.getTime() < now ? "overdue" : "future";
}

function ItemRow({
  it,
  now,
  tone,
  i,
  selected,
  onSelect,
}: {
  it: InterviewItem;
  now: number;
  tone: Group | "done";
  i: number;
  selected: boolean;
  onSelect: (id: number) => void;
}) {
  const when = it.eventTime ?? it.deadline;
  const cd = countdown(when, now);
  const meta = itemDisplayMeta(it);

  return (
    <button
      type="button"
      onClick={() => onSelect(it.id)}
      data-testid={`card-item-${it.id}`}
      style={{ animationDelay: `${i * 40}ms` }}
      className={cn(
        "rise w-full text-left block relative overflow-hidden rounded-[20px] p-4 pl-5 transition-all active:scale-[0.99] hover:-translate-y-0.5",
        tone === "overdue" && "bg-[hsl(356_70%_97%)] shadow-md ring-1 ring-[hsl(356_60%_88%)]",
        tone === "today" && "bg-[hsl(254_60%_95%)] shadow-sm",
        (tone === "future" || tone === "undated") && "surface",
        tone === "done" && "bg-muted/70 opacity-70",
        selected && "lg:ring-2 lg:ring-primary lg:shadow-md",
      )}
    >
      {tone === "overdue" && <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-destructive" />}
      {tone === "today" && <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary" />}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn("font-semibold truncate", !meta.hasCompany && "text-[hsl(30_70%_30%)]")} data-testid={`text-company-${it.id}`}>
            {meta.title}
          </p>
          <p className="text-sm text-muted-foreground truncate">{meta.subtitle}</p>
        </div>
        {cd && (
          <span
            className={cn(
              "shrink-0 font-mono-ui text-xs rounded-full px-2.5 py-1",
              tone === "overdue"
                ? "bg-destructive text-destructive-foreground"
                : tone === "today"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground",
            )}
          >
            {cd}
          </span>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-medium">
        {[it.channel, it.type, it.status].filter(Boolean).map((v, k) => (
          <span key={k} className="rounded-full bg-card/80 border border-border px-2 py-0.5 text-foreground/75">
            {v}
          </span>
        ))}
      </div>
      {(it.eventTime || it.deadline) && (
        <div className="mt-2.5 space-y-1 text-[13px]">
          {it.eventTime && <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary" /> Event · {fmtDate(it.eventTime)}</p>}
          {it.deadline && <p className="flex items-center gap-1.5"><Hourglass className="h-3.5 w-3.5 text-primary" /> Deadline · {fmtDate(it.deadline)}</p>}
        </div>
      )}
      {it.reminderStrip && (
        <p className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-[hsl(168_45%_92%)] text-[hsl(168_60%_22%)] px-3 py-1.5 text-xs font-medium">
          <BellRing className="h-3.5 w-3.5" /> {it.reminderStrip}
        </p>
      )}
      {it.missingFlags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">{it.missingFlags.map((f) => <FlagBadge key={f} flag={f} />)}</div>
      )}
    </button>
  );
}

const LABELS: Record<Group, string> = { overdue: "Overdue", today: "Today", future: "Coming up", undated: "Undated" };

export default function Timeline() {
  const [channel, setChannel] = useState<string>();
  const [status, setStatus] = useState<string>();
  const [type, setType] = useState<string>();
  const [doneOpen, setDoneOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const detailRef = useRef<HTMLElement | null>(null);
  const toastedRemindersRef = useRef<Set<number>>(new Set());
  const now = useNow();
  const { toast } = useToast();
  const demo = useDemo();
  const invalidate = useInvalidateItems();
  const updateItem = useUpdateItem();

  const params = { channel, status, type };
  const query = useListItems(params, { query: { enabled: !demo.isDemo, queryKey: getListItemsQueryKey(params) } });
  const demoFiltered = useMemo(() => {
    if (!demo.isDemo) return undefined;
    return demo.items.filter((it) => {
      if (channel && it.channel?.toLowerCase() !== channel.toLowerCase()) return false;
      if (status && it.status.toLowerCase() !== status.toLowerCase()) return false;
      if (type && it.type?.toLowerCase() !== type.toLowerCase()) return false;
      return true;
    });
  }, [demo.isDemo, demo.items, channel, status, type]);

  const items = demo.isDemo ? demoFiltered : query.data;
  const isLoading = demo.isDemo ? false : query.isLoading;
  const isError = demo.isDemo ? false : query.isError;
  const refetch = query.refetch;

  const groups = useMemo(() => {
    const g: Record<Group | "done", InterviewItem[]> = { overdue: [], today: [], future: [], undated: [], done: [] };
    for (const it of items ?? []) g[isDone(it.status) ? "done" : groupOf(it, now)].push(it);
    const t = (x: InterviewItem) => new Date(x.eventTime ?? x.deadline ?? 0).getTime();
    (["overdue", "today", "future"] as const).forEach((k) => g[k].sort((a, b) => t(a) - t(b)));
    return g;
  }, [items, now]);

  const liveCounts = useMemo(() => {
    const list = items ?? [];
    let needsDate = 0;
    for (const it of list) {
      if (!isDone(it.status) && ((it.missingFlags?.length ?? 0) > 0 || (!it.eventTime && !it.deadline))) {
        needsDate++;
      }
    }
    return {
      overdueCount: groups.overdue.length,
      todayCount: groups.today.length,
      upcomingCount: groups.future.length,
      needsReviewCount: needsDate,
    };
  }, [items, groups]);

  const activeReminders = useMemo(
    () => (items ?? []).filter((it) => !isDone(it.status) && Boolean(it.reminderStrip) && !it.reminderDismissed),
    [items],
  );

  // Surface new upcoming reminders as a 4-second bottom toast once per session
  useEffect(() => {
    if (activeReminders.length === 0) return;
    const firstUnshown = activeReminders.find((it) => !toastedRemindersRef.current.has(it.id));
    if (firstUnshown) {
      toastedRemindersRef.current.add(firstUnshown.id);
      const meta = itemDisplayMeta(firstUnshown);
      toast({
        title: `${meta.title}`,
        description: firstUnshown.reminderStrip ?? "Upcoming interview reminder",
      });
    }
  }, [activeReminders, toast]);

  const dismissReminder = (id: number) => {
    if (demo.isDemo) {
      demo.updateItem(id, { dismissReminder: true });
      toast({ title: "Reminder dismissed", description: "The timeline entry was kept." });
      return;
    }
    updateItem.mutate(
      { id, data: { dismissReminder: true } },
      {
        onSuccess: () => {
          invalidate(id);
          toast({ title: "Reminder dismissed", description: "The timeline entry was kept." });
        },
        onError: () => toast({ title: "Could not dismiss reminder", variant: "destructive" }),
      },
    );
  };

  const orderedItems = useMemo(
    () => [...groups.overdue, ...groups.today, ...groups.future, ...groups.undated, ...groups.done],
    [groups],
  );

  useEffect(() => {
    if (orderedItems.length === 0) {
      setSelectedId(null);
      return;
    }
    if (selectedId == null || !orderedItems.some((it) => it.id === selectedId)) {
      setSelectedId(orderedItems[0].id);
    }
  }, [orderedItems, selectedId]);

  const handleSelectItem = (id: number) => {
    setSelectedId(id);
    if (window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  const toggle = (cur: string | undefined, v: string, set: (x?: string) => void) => set(cur === v ? undefined : v);
  const filtered = !!(channel || status || type);
  let idx = 0;

  return (
    <div className="flex-1 w-full bg-background flex flex-col">
      <header className="sticky top-0 z-20 w-full border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="w-full px-4 lg:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono-ui text-[10px] uppercase tracking-[0.2em] text-primary">Your timeline</p>
            <h1 className="font-display text-[22px] leading-tight">Interview Command Centre</h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/needs-date"
              data-testid="link-needs-date"
              className="inline-flex items-center gap-2 h-9 pl-3 pr-1.5 rounded-full bg-[hsl(38_90%_92%)] text-[hsl(30_70%_28%)] text-sm font-semibold transition active:scale-95"
            >
              <CalendarX2 className="h-4 w-4" /> Needs a date
              <span className="min-w-6 h-6 px-1.5 rounded-full bg-card grid place-items-center text-xs font-mono-ui" data-testid="text-needs-count">
                {liveCounts.needsReviewCount}
              </span>
            </Link>
            <span className="hidden sm:inline text-xs text-muted-foreground" data-testid="text-summary-counts">
              {liveCounts.overdueCount} overdue · {liveCounts.todayCount} today · {liveCounts.upcomingCount} ahead
            </span>
            <Link
              href="/paste"
              data-testid="button-paste-invite-desktop"
              className="hidden lg:inline-flex items-center gap-2 h-10 px-4 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-sm transition active:scale-95 hover:opacity-95"
            >
              <ClipboardPaste className="h-4 w-4" /> Paste invite
            </Link>

            <Popover open={notifOpen} onOpenChange={setNotifOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  data-testid="button-notifications"
                  aria-label="Notifications"
                  className="relative h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-colors"
                >
                  <Bell className="h-5 w-5" />
                  {activeReminders.length > 0 && (
                    <span
                      data-testid="badge-notifications-count"
                      className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold grid place-items-center"
                    >
                      {activeReminders.length}
                    </span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 sm:w-96 p-0 rounded-2xl overflow-hidden shadow-xl">
                <div className="px-4 py-3 border-b border-border/70 flex items-center justify-between bg-secondary/30">
                  <span className="text-sm font-semibold">Upcoming reminders</span>
                  <span className="font-mono-ui text-xs text-muted-foreground">{activeReminders.length}</span>
                </div>
                {activeReminders.length === 0 ? (
                  <div className="p-6 text-center" data-testid="empty-notifications">
                    <p className="text-sm font-medium text-foreground">No upcoming reminders</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Scheduled interviews and deadlines within your reminder window appear here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/60 max-h-80 overflow-y-auto">
                    {activeReminders.map((it) => {
                      const meta = itemDisplayMeta(it);
                      const cd = countdown(it.eventTime ?? it.deadline, now);
                      return (
                        <div key={it.id} className="p-3.5 flex items-start gap-2.5 hover:bg-secondary/30 transition" data-testid={`notification-item-${it.id}`}>
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectItem(it.id);
                              setNotifOpen(false);
                            }}
                            className="flex-1 text-left min-w-0"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold truncate">{meta.title}</p>
                              {cd && <span className="font-mono-ui text-[11px] text-primary shrink-0">{cd}</span>}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">{meta.subtitle}</p>
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[hsl(168_60%_24%)]">
                              <BellRing className="h-3 w-3" /> {it.reminderStrip}
                            </p>
                          </button>
                          <button
                            type="button"
                            data-testid={`button-dismiss-reminder-${it.id}`}
                            title="Dismiss reminder"
                            onClick={() => dismissReminder(it.id)}
                            className="h-7 w-7 shrink-0 grid place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </PopoverContent>
            </Popover>

            <Link href="/settings" data-testid="link-settings" className="h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-colors">
              <Settings className="h-5 w-5" />
            </Link>
          </div>
        </div>
        <div className="sm:hidden px-4 pb-2 text-xs text-muted-foreground">
          {liveCounts.overdueCount} overdue · {liveCounts.todayCount} today · {liveCounts.upcomingCount} ahead
        </div>
      </header>

      <div className="flex-1 w-full lg:grid lg:grid-cols-[440px_1fr] xl:grid-cols-[480px_1fr]">
        <aside className="w-full lg:border-r lg:border-border/70 lg:bg-background/60 pb-28 lg:pb-10">
          <div className="px-4 pt-3 pb-2 space-y-2 border-b border-border/50">
            <div className="flex gap-1.5 overflow-x-auto lg:flex-wrap no-scrollbar pb-0.5">
              {CHANNELS.map((c) => (
                <Chip key={c} testId={`chip-channel-${c}`} active={channel === c} onClick={() => toggle(channel, c, setChannel)}>
                  {c}
                </Chip>
              ))}
            </div>
            <div className="flex gap-1.5 overflow-x-auto lg:flex-wrap no-scrollbar pb-0.5">
              {STATUSES.map((s) => (
                <Chip key={s} testId={`chip-status-${s}`} active={status === s} onClick={() => toggle(status, s, setStatus)}>
                  {s}
                </Chip>
              ))}
              <span className="w-px bg-border mx-1 shrink-0" />
              {TYPES.map((t) => (
                <Chip key={t} testId={`chip-type-${t}`} active={type === t} onClick={() => toggle(type, t, setType)}>
                  {t}
                </Chip>
              ))}
            </div>
          </div>

          {isLoading ? (
            <SkeletonCards n={3} />
          ) : isError ? (
            <ErrorCard onRetry={() => refetch()} />
          ) : (items ?? []).length === 0 ? (
            <Empty
              icon={<Inbox className="h-7 w-7" />}
              title={filtered ? "Nothing matches" : "A quiet timeline"}
              body={
                filtered
                  ? "No items fit these filters. Clear a chip to see more."
                  : "Paste an invite from Gmail, LinkedIn, Indeed, Internshala or WhatsApp and it lands here with any missing facts clearly flagged."
              }
              action={
                !filtered ? (
                  <Link
                    href="/paste"
                    data-testid="link-empty-paste"
                    className="mt-2 h-10 px-5 rounded-full bg-primary text-primary-foreground text-sm font-semibold inline-flex items-center gap-2"
                  >
                    <ClipboardPaste className="h-4 w-4" /> Paste your first invite
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="px-4 space-y-6 mt-4">
              {(["overdue", "today", "future", "undated"] as const).map(
                (g) =>
                  groups[g].length > 0 && (
                    <section key={g} data-testid={`group-${g}`}>
                      <h2
                        className={cn(
                          "mb-2 px-1 text-xs font-bold uppercase tracking-[0.14em]",
                          g === "overdue" ? "text-destructive" : g === "today" ? "text-primary" : "text-muted-foreground",
                        )}
                      >
                        {LABELS[g]} <span className="font-mono-ui font-normal">· {groups[g].length}</span>
                      </h2>
                      <div className="space-y-2.5">
                        {groups[g].map((it) => (
                          <ItemRow
                            key={it.id}
                            it={it}
                            now={now}
                            tone={g}
                            i={idx++}
                            selected={selectedId === it.id}
                            onSelect={handleSelectItem}
                          />
                        ))}
                      </div>
                    </section>
                  ),
              )}
              {groups.done.length > 0 && (
                <section>
                  <button
                    data-testid="button-toggle-done"
                    onClick={() => setDoneOpen(!doneOpen)}
                    className="w-full flex items-center justify-between px-4 h-11 rounded-2xl bg-muted/70 text-muted-foreground text-sm font-semibold"
                  >
                    Done · {groups.done.length}
                    <ChevronDown className={cn("h-4 w-4 transition-transform", doneOpen && "rotate-180")} />
                  </button>
                  {doneOpen && (
                    <div className="space-y-2.5 mt-2.5">
                      {groups.done.map((it, i) => (
                        <ItemRow
                          key={it.id}
                          it={it}
                          now={now}
                          tone="done"
                          i={i}
                          selected={selectedId === it.id}
                          onSelect={handleSelectItem}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </aside>

        <main ref={detailRef} className={cn("w-full bg-card/35 border-t lg:border-t-0 border-border/70 pb-24 lg:pb-8", selectedId == null && "hidden lg:block")}>
          {selectedId != null ? (
            <ItemDetailContent id={selectedId} embedded onDeleted={() => setSelectedId(null)} />
          ) : (
            <div className="h-full min-h-[calc(100dvh-73px)] flex items-center justify-center p-10">
              <div className="surface max-w-md w-full p-8 text-center flex flex-col items-center gap-3">
                <div className="h-14 w-14 rounded-2xl tonal grid place-items-center text-primary">
                  <ClipboardPaste className="h-7 w-7" />
                </div>
                <h2 className="font-display text-2xl">Ready for your first invite</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Paste an interview or assessment invite from Gmail, LinkedIn, Indeed, Internshala, or WhatsApp. Extracted details, meeting links, excerpts, and prep notes appear right here.
                </p>
                <Link
                  href="/paste"
                  className="mt-2 h-11 px-6 rounded-full bg-primary text-primary-foreground text-sm font-semibold inline-flex items-center gap-2 transition active:scale-95"
                >
                  <ClipboardPaste className="h-4 w-4" /> Paste invite
                </Link>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
                  Real data only — nothing is invented or guessed.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      <div className="lg:hidden fixed bottom-5 right-5 z-30">
        <Link
          href="/paste"
          data-testid="button-paste-invite"
          className="pop inline-flex items-center gap-2 h-14 px-6 rounded-2xl bg-primary text-primary-foreground font-semibold shadow-xl transition active:scale-95 hover:-translate-y-0.5"
        >
          <ClipboardPaste className="h-5 w-5" /> Paste invite
        </Link>
      </div>
    </div>
  );
}
