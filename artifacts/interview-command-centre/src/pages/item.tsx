import { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "wouter";
import { Check, Loader2, RotateCcw, Link2, Quote, FileText, NotebookPen, CheckCircle2, Info } from "lucide-react";
import { useGetItem, getGetItemQueryKey, useUpdateItem, useDeleteItem, type InterviewItemUpdate } from "@workspace/api-client-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { CHANNELS, TYPES, STATUSES, isDone, toLocalInput, fromLocalInput, Shell, BackBar, FlagBadge, SourceTag, SkeletonCards, ErrorCard, useInvalidateItems } from "@/lib/ui";

type Form = { company: string; role: string; eventTime: string; deadline: string; selectedLink: string; status: string; channel: string; type: string };

const inputCls = "w-full h-11 rounded-xl bg-secondary/50 px-3 text-[15px] outline-none focus:ring-2 focus:ring-primary/40 transition";

export default function ItemDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const invalidate = useInvalidateItems();
  const { data: item, isLoading, isError, refetch } = useGetItem(id, { query: { enabled: !!id, queryKey: getGetItemQueryKey(id) } });
  const update = useUpdateItem();
  const del = useDeleteItem();
  const [form, setForm] = useState<Form | null>(null);
  const [note, setNote] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);
  const initFor = useRef<number | null>(null);

  useEffect(() => {
    if (item && initFor.current !== item.id) {
      initFor.current = item.id;
      setForm({
        company: item.company ?? "", role: item.role ?? "", eventTime: toLocalInput(item.eventTime), deadline: toLocalInput(item.deadline),
        selectedLink: item.selectedLink ?? "", status: item.status, channel: item.channel ?? "", type: item.type ?? "",
      });
      setNote(item.prepNote);
    }
  }, [item]);

  const send = (data: InterviewItemUpdate, msg: string) =>
    update.mutate({ id, data }, {
      onSuccess: () => { invalidate(id); toast({ title: msg }); setSavedFlash(true); setTimeout(() => setSavedFlash(false), 1400); },
      onError: () => toast({ title: "Could not save", description: "Your edits are still on screen.", variant: "destructive" }),
    });

  const saveFields = () => {
    if (!form || !item) return;
    const n = (v: string) => (v.trim() ? v.trim() : null);
    const data: InterviewItemUpdate = {};
    if (n(form.company) !== item.company) data.company = n(form.company);
    if (n(form.role) !== item.role) data.role = n(form.role);
    if (form.eventTime !== toLocalInput(item.eventTime)) data.eventTime = fromLocalInput(form.eventTime);
    if (form.deadline !== toLocalInput(item.deadline)) data.deadline = fromLocalInput(form.deadline);
    if (n(form.selectedLink) !== item.selectedLink) data.selectedLink = n(form.selectedLink);
    if (form.status !== item.status) data.status = form.status;
    if (n(form.channel) !== item.channel) data.channel = n(form.channel);
    if (n(form.type) !== item.type) data.type = n(form.type);
    if (Object.keys(data).length === 0) { toast({ title: "No changes to save" }); return; }
    send(data, "Changes saved");
  };

  if (isLoading || (!item && !isError)) return <Shell><BackBar title="Item" /><SkeletonCards n={3} /></Shell>;
  if (isError || !item || !form) return <Shell><BackBar title="Item" /><ErrorCard onRetry={() => refetch()} /></Shell>;

  const done = isDone(item.status);
  const set = (k: keyof Form) => (v: string) => setForm({ ...form, [k]: v });
  const src = item.fieldSources;

  const field = (label: string, k: keyof Form, source?: string | null, children?: React.ReactNode) => (
    <div className="py-3" key={k}>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-semibold text-muted-foreground">{label}</label>
        <SourceTag source={source} />
      </div>
      {children ?? <input data-testid={`input-${k}`} value={form[k]} onChange={(e) => set(k)(e.target.value)} placeholder="Blank — not in the invite" className={inputCls} />}
    </div>
  );
  const select = (k: keyof Form, opts: string[]) => (
    <select data-testid={`select-${k}`} value={form[k]} onChange={(e) => set(k)(e.target.value)} className={inputCls}>
      <option value="">Blank</option>
      {[...new Set([...opts, ...(form[k] ? [form[k]] : [])])].map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <Shell>
      <BackBar title="Item detail" right={item.missingFlags.length > 0 ? <span data-testid="status-missing" className="rounded-full bg-[hsl(38_90%_92%)] text-[hsl(30_70%_28%)] px-3 py-1 text-xs font-bold">Missing</span> : undefined} />
      <div className="px-4 space-y-4">
        <div className={cn("rise rounded-[20px] p-5", done ? "bg-muted" : "bg-[hsl(254_60%_94%)]")}>
          <h2 className="font-display text-2xl leading-tight" data-testid="text-company">{item.company ?? <span className="italic text-muted-foreground">Company blank</span>}</h2>
          <p className="text-muted-foreground" data-testid="text-role">{item.role ?? <span className="italic">Role blank</span>}</p>
          {item.missingFlags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{item.missingFlags.map((f) => <FlagBadge key={f} flag={f} />)}</div>}
          <button
            data-testid={done ? "button-reopen" : "button-mark-done"}
            onClick={() => send({ status: done ? "Scheduled" : "Done" }, done ? "Reopened" : "Marked done")}
            className={cn("mt-4 h-10 px-4 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition active:scale-95", done ? "bg-card border border-border" : "bg-primary text-primary-foreground")}
          >
            {done ? <RotateCcw className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />} {done ? "Reopen" : "Mark done"}
          </button>
        </div>

        <div className="rise surface px-4 py-1 divide-y divide-border/70" style={{ animationDelay: "60ms" }}>
          {field("Company", "company", src.company)}
          {field("Role", "role", src.role)}
          {field("Event time", "eventTime", src.eventTime, <input type="datetime-local" data-testid="input-eventTime" value={form.eventTime} onChange={(e) => set("eventTime")(e.target.value)} className={inputCls} />)}
          {field("Deadline", "deadline", src.deadline, <input type="datetime-local" data-testid="input-deadline" value={form.deadline} onChange={(e) => set("deadline")(e.target.value)} className={inputCls} />)}
          {field("Link", "selectedLink", src.selectedLink)}
          {field("Status", "status", src.status, select("status", STATUSES))}
          {field("Channel", "channel", src.channel, select("channel", CHANNELS))}
          {field("Type", "type", src.type, select("type", TYPES))}
          <div className="py-3">
            <button data-testid="button-save-fields" onClick={saveFields} disabled={update.isPending} className="w-full h-12 rounded-full bg-primary text-primary-foreground font-semibold inline-flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-50">
              {update.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : savedFlash ? <Check className="h-4 w-4 pop" /> : null}
              {savedFlash ? "Saved" : "Save changes"}
            </button>
          </div>
        </div>

        <Section icon={<Link2 className="h-4 w-4" />} title="Link candidates" delay={120}>
          {item.linkCandidates.length === 0 ? <p className="text-sm text-muted-foreground">No links found in the paste.</p> : (
            <div className="space-y-2">
              {[...item.linkCandidates].sort((a, b) => a.order - b.order).map((c) => {
                const sel = item.selectedLink === c.url;
                return (
                  <button key={c.order} data-testid={`radio-link-${c.order}`} onClick={() => { set("selectedLink")(c.url); send({ selectedLink: c.url }, "Link selected"); }}
                    className={cn("w-full text-left flex gap-3 rounded-2xl p-3 border transition", sel ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/50")}>
                    <span className={cn("mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 grid place-items-center", sel ? "border-primary" : "border-input")}>{sel && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{c.label}</span>
                      <span className="block font-mono-ui text-xs text-primary break-all">{c.url}</span>
                      {c.excerpt && <span className="block text-xs text-muted-foreground mt-1">{c.excerpt}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Section>

        <Section icon={<Quote className="h-4 w-4" />} title="Candidate excerpts" delay={160}>
          {item.excerpts.length === 0 ? <p className="text-sm text-muted-foreground">No excerpts captured.</p> : (
            <ol className="space-y-2">
              {[...item.excerpts].sort((a, b) => a.order - b.order).map((e) => (
                <li key={e.order} className="rounded-xl bg-secondary/50 p-3">
                  <span className="font-mono-ui text-[10px] uppercase tracking-wider text-primary">{e.field}</span>
                  <p className="text-sm mt-0.5">{e.text}</p>
                </li>
              ))}
            </ol>
          )}
        </Section>

        <Section icon={<NotebookPen className="h-4 w-4" />} title="Prep note" delay={200}>
          <textarea data-testid="input-prep-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Your notes for this one." className="w-full min-h-[120px] rounded-xl bg-secondary/50 p-3 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
          <button data-testid="button-save-note" disabled={note === item.prepNote || update.isPending} onClick={() => send({ prepNote: note }, "Prep note saved")} className="mt-2 h-10 px-4 rounded-full bg-secondary text-secondary-foreground text-sm font-semibold disabled:opacity-40">Save note</button>
        </Section>

        <Section icon={<Info className="h-4 w-4" />} title="Why was this imported?" delay={220}>
          <p className="text-sm text-muted-foreground" data-testid="text-import-reason">{item.importReason}</p>
        </Section>

        <Section icon={<FileText className="h-4 w-4" />} title="Original paste" delay={240}>
          <pre data-testid="text-raw-invite" className="whitespace-pre-wrap break-words font-mono-ui text-xs leading-relaxed rounded-xl bg-muted/60 p-3 max-h-80 overflow-auto">{item.rawInvite}</pre>
        </Section>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button data-testid="button-delete-item" className="w-full h-12 text-destructive font-semibold rounded-full hover:bg-destructive/5">Delete item</button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-3xl max-w-[400px]">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this item?</AlertDialogTitle>
              <AlertDialogDescription>The item, its original paste and your prep note will be removed. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">Keep</AlertDialogCancel>
              <AlertDialogAction data-testid="button-confirm-delete" className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => del.mutate({ id }, { onSuccess: () => { invalidate(); toast({ title: "Item deleted" }); navigate("/"); }, onError: () => toast({ title: "Could not delete", variant: "destructive" }) })}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Shell>
  );
}

function Section({ icon, title, children, delay }: { icon: React.ReactNode; title: string; children: React.ReactNode; delay: number }) {
  return (
    <section className="rise surface p-4" style={{ animationDelay: `${delay}ms` }}>
      <h3 className="flex items-center gap-2 text-sm font-semibold mb-3"><span className="h-7 w-7 rounded-lg tonal grid place-items-center text-primary">{icon}</span>{title}</h3>
      {children}
    </section>
  );
}
