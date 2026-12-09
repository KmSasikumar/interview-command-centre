import { useState } from "react";
import { useLocation } from "wouter";
import { ShieldAlert, BellRing, BatteryCharging, Lock, CheckCircle2, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetSettings, getGetSettingsQueryKey, useUpdateSettings, getExportDataQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Shell, BackBar } from "@/lib/ui";

export default function Onboarding() {
  const { data: s } = useGetSettings();
  const update = useUpdateSettings();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [accessOpened, setAccessOpened] = useState(false);

  const persist = (data: Parameters<typeof update.mutate>[0]["data"], after?: () => void) =>
    update.mutate({ data }, {
      onSuccess: (next) => { qc.setQueryData(getGetSettingsQueryKey(), next); qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() }); qc.invalidateQueries({ queryKey: getExportDataQueryKey() }); after?.(); },
      onError: () => toast({ title: "Could not save progress", variant: "destructive" }),
    });

  const go = (n: number) => { setStep(n); persist({ onboardingStep: n }); };
  const finish = (mode: "notifications" | "manual") =>
    persist({ onboardingCompleted: true, onboardingMode: mode, onboardingStep: 3 }, () => { toast({ title: mode === "manual" ? "Manual paste mode is ready" : "Setup finished" }); navigate("/"); });

  const primary = "w-full h-13 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold transition active:scale-[0.98] inline-flex items-center justify-center gap-2 disabled:opacity-50";
  const outlined = "w-full py-3 rounded-full border border-primary/40 text-primary font-semibold transition active:scale-[0.98]";
  const textBtn = "w-full py-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground";

  return (
    <Shell>
      <BackBar title="First-run setup" />
      <div className="px-4">
        <div className="flex items-center gap-2 mb-4">
          {[1, 2, 3].map((n) => <span key={n} className={cn("h-1.5 flex-1 rounded-full transition-all duration-500", n <= step ? "bg-primary" : "bg-border")} />)}
        </div>
        <p data-testid="text-step" className="font-mono-ui text-xs uppercase tracking-[0.18em] text-primary">Step {step} of 3</p>

        <div key={step} className="rise mt-2">
          {step === 1 && (
            <>
              <Hero icon={<ShieldAlert className="h-7 w-7" />} title="Allow restricted settings" body="Because this app is sideloaded, Android hides some permissions until you allow them." />
              <ol className="surface mt-4 p-4 space-y-3 text-sm list-decimal list-inside marker:text-primary marker:font-bold">
                <li>Open App info for Interview Command Centre.</li>
                <li>Tap the three-dot menu at the top right.</li>
                <li>Choose “Allow restricted settings” and confirm.</li>
              </ol>
              <div className="mt-6 space-y-2">
                <button data-testid="button-continue-step1" className={primary} onClick={() => go(2)}>Continue</button>
                <button data-testid="button-open-app-info" className={outlined} onClick={() => toast({ title: "Open App info", description: "Long-press the app icon and choose App info." })}>Open App info</button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <Hero icon={<BellRing className="h-7 w-7" />} title="Grant Notification Access" body="Read this first, then decide." />
              <div className="mt-4 rounded-[20px] bg-[hsl(168_45%_93%)] p-4 text-sm text-[hsl(168_50%_18%)] space-y-2" data-testid="text-privacy">
                <p className="flex items-center gap-2 font-semibold"><Lock className="h-4 w-4" /> What this app reads</p>
                <p>Only notifications from Gmail, LinkedIn, Indeed, Internshala and WhatsApp that look like interview or assessment invites.</p>
                <p>It never replies, never applies, and never sends your messages anywhere else. You can revoke access any time.</p>
              </div>
              <div className="mt-6 space-y-2">
                {!accessOpened ? (
                  <button data-testid="button-open-notification-access" className={primary} onClick={() => { setAccessOpened(true); persist({ notificationAccessStatus: "requested" }); toast({ title: "Notification Access", description: "Enable Interview Command Centre in the system list." }); }}>Open Notification Access</button>
                ) : (
                  <button data-testid="button-continue-step2" className={primary} onClick={() => go(3)}>Continue</button>
                )}
                <button data-testid="button-manual-paste" className={textBtn} onClick={() => finish("manual")}>Continue with manual paste</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <Hero icon={<BatteryCharging className="h-7 w-7" />} title="Keep the listener alive" body="Some phones stop background apps to save battery." />
              {s?.observedFailure ? (
                <ol className="surface mt-4 p-4 space-y-3 text-sm list-decimal list-inside marker:text-primary marker:font-bold ring-1 ring-destructive/30" data-testid="text-failure-guide">
                  <li>A capture failure was observed on this device.</li>
                  <li>Set battery usage to <b>Unrestricted</b> in App info.</li>
                  <li>If your phone has <b>Autostart</b>, switch it on for this app.</li>
                </ol>
              ) : (
                <div className="surface mt-4 p-5 flex items-center gap-3" data-testid="text-no-failure">
                  <CheckCircle2 className="h-6 w-6 text-accent" />
                  <p className="text-sm">No failures observed. Nothing to change right now.</p>
                </div>
              )}
              <div className="mt-6 space-y-2">
                <button data-testid="button-finish-setup" className={primary} disabled={update.isPending} onClick={() => finish("notifications")}>
                  {update.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Finish setup
                </button>
                {s?.observedFailure && <button data-testid="button-open-app-info-3" className={outlined} onClick={() => toast({ title: "Open App info", description: "Battery → Unrestricted." })}>Open App info</button>}
                <button data-testid="button-manual-paste-3" className={textBtn} onClick={() => finish("manual")}>Continue with manual paste</button>
              </div>
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}

function Hero({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-[20px] bg-[hsl(254_60%_94%)] p-6">
      <div className="h-14 w-14 rounded-2xl bg-card grid place-items-center text-primary shadow-sm">{icon}</div>
      <h2 className="font-display text-2xl mt-4">{title}</h2>
      <p className="text-sm text-muted-foreground mt-1">{body}</p>
    </div>
  );
}
