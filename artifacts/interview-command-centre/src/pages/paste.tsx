import { useState } from "react";
import { useLocation } from "wouter";
import { Loader2, ShieldCheck } from "lucide-react";
import { useCreateItemFromPaste } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useDemo } from "@/lib/demo-context";
import { CHANNELS, Shell, BackBar, Chip, useInvalidateItems } from "@/lib/ui";

export default function Paste() {
  const [raw, setRaw] = useState("");
  const [channel, setChannel] = useState<string | null>(null);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const demo = useDemo();
  const invalidate = useInvalidateItems();
  const create = useCreateItemFromPaste();

  const save = () => {
    if (!raw.trim()) return;
    if (demo.isDemo) {
      const item = demo.createItemFromPaste(raw, channel);
      toast({
        title: "Saved to demo timeline",
        description: item.missingFlags.length ? `${item.missingFlags.length} fact(s) flagged as missing.` : "All key facts found.",
      });
      navigate(`/items/${item.id}`);
      return;
    }
    create.mutate(
      { data: { rawInvite: raw, channel } },
      {
        onSuccess: (item) => {
          invalidate(item.id);
          toast({ title: "Saved to your timeline", description: item.missingFlags.length ? `${item.missingFlags.length} fact(s) flagged as missing.` : "All key facts found." });
          navigate(`/items/${item.id}`);
        },
        onError: () => toast({ title: "Could not save", description: "Your paste is still here. Try again.", variant: "destructive" }),
      },
    );
  };

  return (
    <Shell>
      <BackBar title="Paste Inbox" />
      <div className="px-4 space-y-4">
        <div className="rise surface p-4 shadow-lg ring-1 ring-primary/15">
          <label htmlFor="raw" className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Raw invite</label>
          <textarea
            id="raw"
            data-testid="input-raw-invite"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="Paste the whole email, LinkedIn message or WhatsApp text exactly as you received it."
            className="mt-2 w-full min-h-[260px] resize-y rounded-2xl bg-secondary/50 p-4 text-[15px] leading-relaxed outline-none focus:ring-2 focus:ring-primary/40 transition placeholder:text-muted-foreground/70"
          />
          <p className="mt-1 text-right font-mono-ui text-[11px] text-muted-foreground">{raw.length} chars</p>
        </div>

        <div className="rise surface p-4" style={{ animationDelay: "80ms" }}>
          <p className="text-sm font-semibold">Where did it come from?</p>
          <p className="text-xs text-muted-foreground">Optional. Leave unselected if unsure.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CHANNELS.map((c) => <Chip key={c} testId={`chip-paste-channel-${c}`} active={channel === c} onClick={() => setChannel(channel === c ? null : c)}>{c}</Chip>)}
          </div>
        </div>

        <div className="rise pt-2 flex flex-col items-center gap-3" style={{ animationDelay: "140ms" }}>
          <button
            data-testid="button-save-paste"
            onClick={save}
            disabled={!raw.trim() || create.isPending}
            className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold shadow-md disabled:opacity-40 transition active:scale-[0.98] inline-flex items-center justify-center gap-2"
          >
            {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save
          </button>
          <p className="flex items-start gap-2 text-xs text-muted-foreground px-4 text-center">
            <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
            Nothing is guessed. Facts the invite does not state stay blank and visibly flagged until you fill them in.
          </p>
        </div>
      </div>
    </Shell>
  );
}
