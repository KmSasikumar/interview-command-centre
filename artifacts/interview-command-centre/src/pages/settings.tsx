import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { BellRing, Battery, BatteryCharging, Signal, Moon, ShieldCheck, Gauge, Plug, HelpCircle, Compass, Download, Trash2, Sparkles, ChevronRight, Loader2, Wrench } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetSettings, getGetSettingsQueryKey, useUpdateSettings, useExportData, getExportDataQueryKey, useDeleteAllData, type AppSettingsUpdate } from "@workspace/api-client-react";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Shell, BackBar, SkeletonCards, ErrorCard, useInvalidateItems } from "@/lib/ui";

function Group({ title, children, delay }: { title: string; children: ReactNode; delay: number }) {
  return (
    <section className="rise" style={{ animationDelay: `${delay}ms` }}>
      <h2 className="px-2 mb-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">{title}</h2>
      <div className="surface divide-y divide-border/70 overflow-hidden">{children}</div>
    </section>
  );
}

function Row({ icon, title, sub, trailing, tone = "primary", testId }: { icon: ReactNode; title: string; sub?: ReactNode; trailing?: ReactNode; tone?: "primary" | "red" | "teal" | "grey"; testId?: string }) {
  const tones = { primary: "bg-secondary text-primary", red: "bg-[hsl(356_70%_95%)] text-destructive", teal: "bg-[hsl(168_45%_92%)] text-[hsl(168_60%_26%)]", grey: "bg-muted text-muted-foreground" };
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

function Observed({ v }: { v: string | null }) {
  return v ? <span className="font-medium text-foreground/80">{v}</span> : <span className="italic text-muted-foreground/70">Not observed</span>;
}

export default function SettingsPage() {
  const { data: s, isLoading, isError, refetch } = useGetSettings();
  const update = useUpdateSettings();
  const qc = useQueryClient();
  const { toast } = useToast();
  const invalidateItems = useInvalidateItems();
  const [, navigate] = useLocation();
  const [why, setWhy] = useState(false);
  const exp = useExportData({ query: { enabled: false, queryKey: getExportDataQueryKey() } });
  const wipe = useDeleteAllData();

  const patch = (data: AppSettingsUpdate, msg?: string) =>
    update.mutate({ data }, {
      onSuccess: (next) => { qc.setQueryData(getGetSettingsQueryKey(), next); qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() }); qc.invalidateQueries({ queryKey: getExportDataQueryKey() }); if (msg) toast({ title: msg }); },
      onError: () => toast({ title: "Could not update setting", variant: "destructive" }),
    });

  const doExport = async () => {
    const r = await exp.refetch();
    if (!r.data) { toast({ title: "Export failed", variant: "destructive" }); return; }
    const blob = new Blob([JSON.stringify(r.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `interview-command-centre-${r.data.exportedAt.slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export downloaded", description: `${r.data.items.length} item(s) included.` });
  };

  if (isLoading) return <Shell><BackBar title="Settings" /><SkeletonCards n={4} /></Shell>;
  if (isError || !s) return <Shell><BackBar title="Settings" /><ErrorCard onRetry={() => refetch()} /></Shell>;

  const sw = (k: "notificationCaptureEnabled" | "batterySaverEnabled" | "uploadOnMobileData" | "quietHoursEnabled") => (
    <Switch data-testid={`switch-${k}`} checked={s[k]} onCheckedChange={(v) => patch({ [k]: v })} />
  );
  const fix = (label: string, data: AppSettingsUpdate, testId: string) => (
    <button data-testid={testId} onClick={() => patch(data, `${label} — marked as fixed`)} className="shrink-0 inline-flex items-center gap-1 h-8 px-3 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold active:scale-95 transition"><Wrench className="h-3.5 w-3.5" /> Fix</button>
  );
  const chev = <ChevronRight className="h-5 w-5 text-muted-foreground" />;

  return (
    <Shell>
      <BackBar title="Settings" />
      <div className="px-4 space-y-6 mt-1">
        <Group title="Notification capture" delay={0}>
          <Row icon={<BellRing className="h-5 w-5" />} title="Capture priority notifications" sub="Gmail, LinkedIn, Indeed, Internshala, WhatsApp" trailing={sw("notificationCaptureEnabled")} />
          <Row icon={<Battery className="h-5 w-5" />} title="Battery" sub={<Observed v={s.batteryStatus} />} tone="teal" />
          <Row icon={<BatteryCharging className="h-5 w-5" />} title="Battery saver" sub="Pause capture when the battery is low" trailing={sw("batterySaverEnabled")} />
          <Row icon={<Signal className="h-5 w-5" />} title="Upload on mobile data" trailing={sw("uploadOnMobileData")} />
          <Row icon={<Moon className="h-5 w-5" />} title="Quiet hours" sub={`${s.quietHoursStart || "11:00 PM"} – ${s.quietHoursEnd || "7:00 AM"}`} trailing={sw("quietHoursEnabled")} />
        </Group>

        <Group title="Health" delay={60}>
          <Row icon={<ShieldCheck className="h-5 w-5" />} title="Notification Access" sub={<Observed v={s.notificationAccessStatus} />} trailing={s.notificationAccessStatus && s.notificationAccessStatus !== "granted" ? fix("Notification Access", { notificationAccessStatus: "granted" }, "button-fix-access") : undefined} />
          <Row icon={<Gauge className="h-5 w-5" />} title="Battery optimisation" sub={<Observed v={s.batteryOptimizationState} />} trailing={s.batteryOptimizationState && s.batteryOptimizationState !== "unrestricted" ? fix("Battery optimisation", { batteryOptimizationState: "unrestricted" }, "button-fix-battery") : undefined} />
          <Row icon={<Plug className="h-5 w-5" />} title="Listener connection" sub={<Observed v={s.listenerConnectionState} />} trailing={s.listenerConnectionState && s.listenerConnectionState !== "connected" ? fix("Listener", { listenerConnectionState: "connected" }, "button-fix-listener") : undefined} />
        </Group>

        <Group title="Help" delay={120}>
          <button data-testid="button-why-imported" onClick={() => setWhy(true)} className="w-full text-left hover:bg-secondary/40 transition"><Row icon={<HelpCircle className="h-5 w-5" />} title="Why was this imported?" trailing={chev} /></button>
          <Link href="/onboarding" data-testid="link-onboarding" className="block hover:bg-secondary/40 transition"><Row icon={<Compass className="h-5 w-5" />} title="First-run setup guide" sub={s.onboardingCompleted ? `Completed${s.onboardingMode ? ` · ${s.onboardingMode}` : ""}` : "Not finished"} trailing={chev} /></Link>
        </Group>

        <Group title="Your data" delay={180}>
          <button data-testid="button-export" onClick={doExport} disabled={exp.isFetching} className="w-full text-left hover:bg-secondary/40 transition"><Row icon={<Download className="h-5 w-5" />} title="Export data" sub="Download everything as JSON" tone="teal" trailing={exp.isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : chev} /></button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button data-testid="button-delete-all" className="w-full text-left hover:bg-destructive/5 transition"><Row icon={<Trash2 className="h-5 w-5" />} title="Delete my data" sub="Removes every item and resets settings" tone="red" /></button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl max-w-[400px]">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete all your data?</AlertDialogTitle>
                <AlertDialogDescription>Every item, paste and prep note will be permanently removed. Consider exporting first.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                <AlertDialogAction data-testid="button-confirm-delete-all" className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => wipe.mutate(undefined as never, { onSuccess: () => { invalidateItems(); qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() }); toast({ title: "All data deleted" }); navigate("/"); }, onError: () => toast({ title: "Could not delete", variant: "destructive" }) })}>
                  Delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Group>

        <Group title="AI ingest" delay={240}>
          <Row icon={<Sparkles className="h-5 w-5" />} tone="grey" title="AI ingest" sub="Not active. Invites are parsed by rules only." trailing={<span data-testid="status-ai-ingest" className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground uppercase tracking-wider">{s.aiIngestStatus || "Held"}</span>} />
        </Group>
        <p className="text-center text-xs text-muted-foreground pb-4">This app never applies to jobs or writes messages for you.</p>
      </div>

      <Dialog open={why} onOpenChange={setWhy}>
        <DialogContent className="rounded-3xl max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Why was this imported?</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>Items only arrive in two ways: you paste an invite, or a priority-channel notification mentions an interview or assessment.</p>
                <p>Each item keeps its own reason, shown at the bottom of its detail page, along with the original text verbatim.</p>
                <p>Nothing is filled in by guesswork. Blank facts stay blank and flagged.</p>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
