import { useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import {
  BellRing,
  Clock,
  Moon,
  HelpCircle,
  Download,
  Trash2,
  ChevronRight,
  Loader2,
  LogOut,
  User,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@workspace/replit-auth-web";
import {
  useGetSettings,
  getGetSettingsQueryKey,
  useUpdateSettings,
  useExportData,
  getExportDataQueryKey,
  useDeleteAllData,
  type AppSettingsUpdate,
} from "@workspace/api-client-react";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useDemo } from "@/lib/demo-context";
import { cn } from "@/lib/utils";
import { Shell, BackBar, SkeletonCards, ErrorCard, useInvalidateItems } from "@/lib/ui";

const REMINDER_TIMING_OPTIONS = [
  { value: 1, label: "1 hour before" },
  { value: 6, label: "6 hours before" },
  { value: 12, label: "12 hours before" },
  { value: 24, label: "24 hours before" },
  { value: 48, label: "48 hours before" },
  { value: 72, label: "72 hours before" },
];

function Group({ title, children, delay }: { title: string; children: ReactNode; delay: number }) {
  return (
    <section className="rise" style={{ animationDelay: `${delay}ms` }}>
      <h2 className="px-2 mb-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">{title}</h2>
      <div className="surface divide-y divide-border/70 overflow-hidden">{children}</div>
    </section>
  );
}

function Row({
  icon,
  title,
  sub,
  trailing,
  tone = "primary",
  testId,
}: {
  icon: ReactNode;
  title: string;
  sub?: ReactNode;
  trailing?: ReactNode;
  tone?: "primary" | "red" | "teal" | "grey";
  testId?: string;
}) {
  const tones = {
    primary: "bg-secondary text-primary",
    red: "bg-[hsl(356_70%_95%)] text-destructive",
    teal: "bg-[hsl(168_45%_92%)] text-[hsl(168_60%_26%)]",
    grey: "bg-muted text-muted-foreground",
  };
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 min-h-[64px]" data-testid={testId}>
      <span className={cn("h-10 w-10 shrink-0 rounded-xl grid place-items-center", tones[tone])}>{icon}</span>
      <div className="flex-1 min-w-0">
        <p className={cn("text-[15px] font-medium", tone === "red" && "text-destructive")}>{title}</p>
        {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
      </div>
      {trailing}
    </div>
  );
}

export default function SettingsPage() {
  const { user, login, logout } = useAuth();
  const demo = useDemo();
  const settingsQuery = useGetSettings({ query: { enabled: !demo.isDemo, queryKey: getGetSettingsQueryKey() } });
  const s = demo.isDemo ? demo.settings : settingsQuery.data;
  const isLoading = demo.isDemo ? false : settingsQuery.isLoading;
  const isError = demo.isDemo ? false : settingsQuery.isError;
  const refetch = settingsQuery.refetch;
  const update = useUpdateSettings();
  const qc = useQueryClient();
  const { toast } = useToast();
  const invalidateItems = useInvalidateItems();
  const [, navigate] = useLocation();
  const [why, setWhy] = useState(false);
  const exp = useExportData({ query: { enabled: false, queryKey: getExportDataQueryKey() } });
  const wipe = useDeleteAllData();

  const patch = (data: AppSettingsUpdate, msg?: string) => {
    if (demo.isDemo) {
      demo.updateSettings(data);
      if (msg) toast({ title: msg });
      return;
    }
    update.mutate(
      { data },
      {
        onSuccess: (next) => {
          qc.setQueryData(getGetSettingsQueryKey(), next);
          qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          invalidateItems();
          if (msg) toast({ title: msg });
        },
        onError: () => toast({ title: "Could not update setting", variant: "destructive" }),
      },
    );
  };

  const doExport = async () => {
    const payload = demo.isDemo ? demo.exportDemoData() : (await exp.refetch()).data;
    if (!payload) {
      toast({ title: "Export failed", variant: "destructive" });
      return;
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview-command-centre-${payload.exportedAt.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export downloaded", description: `${payload.items.length} item(s) included.` });
  };

  if (isLoading) return <Shell><BackBar title="Settings" /><SkeletonCards n={4} /></Shell>;
  if (isError || !s) return <Shell><BackBar title="Settings" /><ErrorCard onRetry={() => refetch()} /></Shell>;

  const displayName = demo.isDemo
    ? "Guest demo session"
    : [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email || "Signed-in account";
  const chev = <ChevronRight className="h-5 w-5 text-muted-foreground" />;

  return (
    <Shell>
      <BackBar title="Settings" />
      <div className="px-4 space-y-6 mt-1">
        <Group title="Account" delay={0}>
          <div className="flex items-center gap-3.5 px-4 py-4" data-testid="section-account">
            {user?.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt={displayName}
                className="h-11 w-11 rounded-full object-cover border border-border shrink-0"
              />
            ) : (
              <span className="h-11 w-11 rounded-full bg-secondary text-primary grid place-items-center shrink-0">
                <User className="h-5 w-5" />
              </span>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-semibold truncate" data-testid="text-account-name">{displayName}</p>
              {demo.isDemo ? (
                <p className="text-xs text-muted-foreground truncate">Sample data only — sign in to save privately</p>
              ) : (
                user?.email && (
                  <p className="text-xs text-muted-foreground truncate" data-testid="text-account-email">{user.email}</p>
                )
              )}
            </div>
            {demo.isDemo ? (
              <button
                type="button"
                data-testid="button-sign-in-from-settings"
                onClick={login}
                className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-95 transition active:scale-95"
              >
                Sign in
              </button>
            ) : (
              <button
                type="button"
                data-testid="button-sign-out"
                onClick={logout}
                className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-border bg-card text-sm font-semibold hover:bg-secondary transition active:scale-95"
              >
                <LogOut className="h-4 w-4 text-muted-foreground" /> Sign out
              </button>
            )}
          </div>
        </Group>

        <Group title="Notifications & reminders" delay={50}>
          <Row
            icon={<BellRing className="h-5 w-5" />}
            title="Upcoming reminders"
            sub="Show reminder strips on timeline cards before events and deadlines"
            trailing={
              <Switch
                data-testid="switch-remindersEnabled"
                checked={s.remindersEnabled}
                onCheckedChange={(v) => patch({ remindersEnabled: v }, v ? "Reminders enabled" : "Reminders paused")}
              />
            }
          />
          <Row
            icon={<Clock className="h-5 w-5" />}
            title="Reminder timing"
            sub="How far ahead to highlight upcoming interviews and deadlines"
            tone="teal"
            trailing={
              <select
                data-testid="select-reminderHoursBefore"
                disabled={!s.remindersEnabled || update.isPending}
                value={s.reminderHoursBefore}
                onChange={(e) => {
                  const hours = Number(e.target.value);
                  patch({ reminderHoursBefore: hours }, `Reminder timing set to ${hours === 1 ? "1 hour" : `${hours} hours`} before`);
                }}
                className="h-9 rounded-xl bg-secondary/70 border border-border px-2.5 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
              >
                {REMINDER_TIMING_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            }
          />
          <Row
            icon={<Moon className="h-5 w-5" />}
            title="Quiet hours"
            sub={s.quietHoursEnabled ? `Active from ${s.quietHoursStart} to ${s.quietHoursEnd}` : "Off"}
            trailing={
              <Switch
                data-testid="switch-quietHoursEnabled"
                checked={s.quietHoursEnabled}
                onCheckedChange={(v) => patch({ quietHoursEnabled: v }, v ? "Quiet hours enabled" : "Quiet hours turned off")}
              />
            }
          />
          {s.quietHoursEnabled && (
            <div className="px-4 py-3.5 bg-secondary/25 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                Start
                <input
                  type="time"
                  data-testid="input-quietHoursStart"
                  value={s.quietHoursStart}
                  onChange={(e) => patch({ quietHoursStart: e.target.value }, "Quiet hours updated")}
                  className="h-9 rounded-lg bg-card border border-border px-2.5 text-xs font-medium text-foreground"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                End
                <input
                  type="time"
                  data-testid="input-quietHoursEnd"
                  value={s.quietHoursEnd}
                  onChange={(e) => patch({ quietHoursEnd: e.target.value }, "Quiet hours updated")}
                  className="h-9 rounded-lg bg-card border border-border px-2.5 text-xs font-medium text-foreground"
                />
              </label>
            </div>
          )}
        </Group>

        <Group title="Your data" delay={100}>
          <button
            type="button"
            data-testid="button-export"
            onClick={doExport}
            disabled={exp.isFetching}
            className="w-full text-left hover:bg-secondary/40 transition"
          >
            <Row
              icon={<Download className="h-5 w-5" />}
              title="Export data"
              sub="Download all your timeline entries and settings as JSON"
              tone="teal"
              trailing={exp.isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : chev}
            />
          </button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button type="button" data-testid="button-delete-all" className="w-full text-left hover:bg-destructive/5 transition">
                <Row
                  icon={<Trash2 className="h-5 w-5" />}
                  title="Delete my data"
                  sub="Permanently removes your timeline items and resets your preferences"
                  tone="red"
                />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl max-w-[400px]">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete all your data?</AlertDialogTitle>
                <AlertDialogDescription>
                  Every item, pasted invite, and prep note in your account will be permanently removed. Consider exporting first.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  data-testid="button-confirm-delete-all"
                  className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => {
                    if (demo.isDemo) {
                      demo.resetDemoData();
                      toast({ title: "Demo data reset" });
                      navigate("/");
                      return;
                    }
                    wipe.mutate(undefined as never, {
                      onSuccess: () => {
                        invalidateItems();
                        qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
                        toast({ title: "All data deleted" });
                        navigate("/");
                      },
                      onError: () => toast({ title: "Could not delete", variant: "destructive" }),
                    });
                  }}
                >
                  {demo.isDemo ? "Reset demo data" : "Delete everything"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Group>

        <Group title="About" delay={150}>
          <button
            type="button"
            data-testid="button-why-imported"
            onClick={() => setWhy(true)}
            className="w-full text-left hover:bg-secondary/40 transition"
          >
            <Row icon={<HelpCircle className="h-5 w-5" />} title="How invite parsing works" trailing={chev} />
          </button>
        </Group>

        <p className="text-center text-xs text-muted-foreground pb-4">
          This app never applies to jobs, writes messages, or invents missing details.
        </p>
      </div>

      <Dialog open={why} onOpenChange={setWhy}>
        <DialogContent className="rounded-3xl max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">How invite parsing works</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>Entries are created only when you paste an invite from Gmail, LinkedIn, Indeed, Internshala, or WhatsApp.</p>
                <p>Each item stores its original paste verbatim alongside extracted excerpts, link candidates, and your prep notes.</p>
                <p>Anything not stated in the invite stays flagged as Needs confirmation, Missing date, or Missing link until you edit it.</p>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
