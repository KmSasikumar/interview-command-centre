import { LogIn, ShieldCheck, CalendarClock, ClipboardPaste, Eye } from "lucide-react";

export default function SignInScreen({ onSignIn, onViewDemo }: { onSignIn: () => void; onViewDemo: () => void }) {
  return (
    <div className="flex-1 w-full bg-background flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md rise surface p-8 sm:p-10 shadow-lg border border-border/80">
        <div className="flex flex-col items-center text-center">
          <div className="h-14 w-14 rounded-2xl bg-[hsl(254_60%_94%)] text-primary grid place-items-center shadow-sm">
            <CalendarClock className="h-7 w-7" />
          </div>
          <p className="mt-5 font-mono-ui text-[11px] uppercase tracking-[0.2em] text-primary">
            Personal Timeline
          </p>
          <h1 className="mt-1 font-display text-3xl leading-tight text-foreground">
            Interview Command Centre
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            Track your interviews and assessments in one calm timeline. Your pasted invites, links, and prep notes stay private to your account.
          </p>
        </div>

        <div className="mt-6 space-y-2.5 rounded-2xl bg-secondary/45 p-4 text-xs text-muted-foreground">
          <div className="flex items-start gap-2.5">
            <ClipboardPaste className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>Paste invites from Gmail, LinkedIn, Indeed, Internshala, or WhatsApp.</span>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" />
            <span>Real data only — missing dates, links, or roles stay visibly flagged.</span>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            data-testid="button-sign-in"
            onClick={onSignIn}
            className="w-full h-12 rounded-full bg-primary text-primary-foreground font-semibold text-sm shadow-md inline-flex items-center justify-center gap-2 transition active:scale-[0.98] hover:opacity-95"
          >
            <LogIn className="h-4 w-4" /> Sign in to continue
          </button>
          <button
            type="button"
            data-testid="button-view-demo"
            onClick={onViewDemo}
            className="w-full h-11 rounded-full bg-card border border-border text-foreground font-semibold text-sm inline-flex items-center justify-center gap-2 transition active:scale-[0.98] hover:bg-secondary"
          >
            <Eye className="h-4 w-4 text-primary" /> View demo
          </button>
        </div>
      </div>
    </div>
  );
}
