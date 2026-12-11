import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Check, Loader2, RotateCcw, Link2, Quote, FileText, NotebookPen, CheckCircle2, Info, ExternalLink, ClipboardPaste } from "lucide-react";
import { useGetItem, getGetItemQueryKey, useUpdateItem, useDeleteItem, type InterviewItemUpdate } from "@workspace/api-client-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useDemo } from "@/lib/demo-context";
import { cn } from "@/lib/utils";
import { CHANNELS, TYPES, STATUSES, isDone, itemDisplayMeta, toLocalInput, fromLocalInput, FlagBadge, SourceTag, SkeletonCards, ErrorCard, useInvalidateItems } from "@/lib/ui";

type Form = { company: string; role: string; eventTime: string; deadline: string; selectedLink: string; status: string; channel: string; type: string };

const inputCls = "w-full h-11 rounded-xl bg-secondary/50 px-3 text-[15px] outline-none focus:ring-2 focus:ring-primary/40 transition";

export function ItemDetailContent({ id, onDeleted, embedded = false }: { id: number; onDeleted?: () => void; embedded?: boolean }) {
  const { toast } = useToast();
  const demo = useDemo();
  const invalidate = useInvalidateItems();
  const query = useGetItem(id, { query: { enabled: !!id && !demo.isDemo, queryKey: getGetItemQueryKey(id) } });
  const item = demo.isDemo ? demo.items.find((it) => it.id === id) : query.data;
  const isLoading = demo.isDemo ? false : query.isLoading;
  const isError = demo.isDemo ? !item : query.isError;
  const refetch = query.refetch;
  const update = useUpdateItem();
  const del = useDeleteItem();
  const [form, setForm] = useState<Form | null>(null);
  const [note, setNote] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);
  const initFor = useRef<string | null>(null);

  useEffect(() => {
    if (item) {
      const key = `${item.id}:${item.updatedAt}`;
      if (initFor.current !== key) {
        initFor.current = key;
        setForm({
          company: item.company ?? "",
          role: item.role ?? "",
          eventTime: toLocalInput(item.eventTime),
          deadline: toLocalInput(item.deadline),
          selectedLink: item.selectedLink ?? "",
          status: item.status,
          channel: item.channel ?? "",
          type: item.type ?? "",
        });
        setNote(item.prepNote);
      }
    }
  }, [item]);

  const send = (data: InterviewItemUpdate, msg: string) => {
    if (demo.isDemo) {
      demo.updateItem(id, data);
      toast({ title: msg });
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1400);
      return;
    }
    update.mutate({ id, data }, {
      onSuccess: () => {
        invalidate(id);
        toast({ title: msg });
        setSavedFlash(true);
        setTimeout(() => setSavedFlash(false), 1400);
      },
      onError: () => toast({ title: "Could not save", description: "Your edits are still on screen.", variant: "destructive" }),
    });
  };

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
    if (Object.keys(data).length === 0) {
      toast({ title: "No changes to save" });
      return;
    }
    send(data, "Changes saved");
  };

  if (isLoading || (!item && !isError)) return <SkeletonCards n={3} />;
  if (isError || !item || !form) return <ErrorCard onRetry={() => refetch()} />;

  const done = isDone(item.status);
  const meta = itemDisplayMeta(item);
  const set = (k: keyof Form) => (v: string) => setForm({ ...form, [k]: v });
  const src = item.fieldSources;

  const field = (label: string, k: keyof Form, source?: string | null, children?: React.ReactNode, placeholder = "Not in invite — enter to confirm") => (
    <div className="py-2.5" key={k}>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-semibold text-muted-foreground">{label}</label>
        <SourceTag source={source} />
      </div>
      {children ?? (
        <input
          data-testid={`input-${k}`}
          value={form[k]}
          onChange={(e) => set(k)(e.target.value)}
          placeholder={placeholder}
          className={inputCls}
        />
      )}
    </div>
  );

  const select = (k: keyof Form, opts: string[]) => (
    <select data-testid={`select-${k}`} value={form[k]} onChange={(e) => set(k)(e.target.value)} className={inputCls}>
      <option value="">Unset</option>
      {[...new Set([...opts, ...(form[k] ? [form[k]] : [])])].map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <div className={cn("space-y-4", embedded ? "p-4 lg:p-6 max-w-3xl" : "px-4")}>
      <div className={cn("rise rounded-[20px] p-5", done ? "bg-muted" : "bg-[hsl(254_60%_94%)]")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl leading-tight" data-testid="text-company">
              {meta.title}
            </h2>
            <p className="text-muted-foreground mt-0.5" data-testid="text-role">
              {meta.subtitle}
            </p>
          </div>
          {item.missingFlags.length > 0 && (
            <span data-testid="status-missing" className="shrink-0 rounded-full bg-[hsl(38_90%_92%)] text-[hsl(30_70%_28%)] px-3 py-1 text-xs font-bold">
              Missing
            </span>
          )}
        </div>
        {item.missingFlags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.missingFlags.map((f) => <FlagBadge key={f} flag={f} />)}
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            data-testid={done ? "button-reopen" : "button-mark-done"}
            onClick={() => send({ status: done ? "Scheduled" : "Done" }, done ? "Reopened" : "Marked done")}
            className={cn(
              "h-10 px-4 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition active:scale-95",
              done ? "bg-card border border-border" : "bg-primary text-primary-foreground",
            )}
          >
            {done ? <RotateCcw className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
            {done ? "Reopen" : "Mark done"}
          </button>
          {item.selectedLink && (
            <a
              href={item.selectedLink}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-full bg-card border border-border text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-secondary transition"
            >
              <ExternalLink className="h-4 w-4 text-primary" /> Open link
            </a>
          )}
          <Link
            href="/paste"
            data-testid="button-paste-invite-detail"
            className="h-10 px-4 rounded-full bg-card border border-border text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-secondary transition"
          >
            <ClipboardPaste className="h-4 w-4 text-primary" /> Paste invite
          </Link>
        </div>
      </div>

      <div className="rise surface p-4" style={{ animationDelay: "40ms" }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
          {field("Company", "company", src.company)}
          {field("Role", "role", src.role)}
          {field(
            "Event time",
            "eventTime",
            src.eventTime,
            <input type="datetime-local" data-testid="input-eventTime" value={form.eventTime} onChange={(e) => set("eventTime")(e.target.value)} className={inputCls} />,
          )}
          {field(
            "Deadline",
            "deadline",
            src.deadline,
            <input type="datetime-local" data-testid="input-deadline" value={form.deadline} onChange={(e) => set("deadline")(e.target.value)} className={inputCls} />,
          )}
          <div className="sm:col-span-2">
            {field("Link", "selectedLink", src.selectedLink, undefined, "Paste meeting or assessment URL")}
          </div>
          {field("Status", "status", src.status, select("status", STATUSES))}
          {field("Channel", "channel", src.channel, select("channel", CHANNELS))}
          {field("Type", "type", src.type, select("type", TYPES))}
        </div>
        <div className="pt-3 mt-1 border-t border-border/60">
          <button
            data-testid="button-save-fields"
            onClick={saveFields}
            disabled={update.isPending}
            className="w-full sm:w-auto sm:px-8 h-11 rounded-full bg-primary text-primary-foreground font-semibold inline-flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-50"
          >
            {update.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : savedFlash ? <Check className="h-4 w-4 pop" /> : null}
            {savedFlash ? "Saved" : "Save changes"}
          </button>
        </div>
      </div>

      <Section icon={<Link2 className="h-4 w-4" />} title="Link candidates" delay={80}>
        {item.linkCandidates.length === 0 ? (
          <p className="text-sm text-muted-foreground">No links found in the paste.</p>
        ) : (
          <div className="space-y-2">
            {[...item.linkCandidates].sort((a, b) => a.order - b.order).map((c) => {
              const sel = item.selectedLink === c.url;
              return (
                <button
                  key={c.order}
                  data-testid={`radio-link-${c.order}`}
                  onClick={() => {
                    set("selectedLink")(c.url);
                    send({ selectedLink: c.url }, "Link selected");
                  }}
                  className={cn(
                    "w-full text-left flex gap-3 rounded-2xl p-3 border transition",
                    sel ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/50",
                  )}
                >
                  <span className={cn("mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 grid place-items-center", sel ? "border-primary" : "border-input")}>
                    {sel && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                  </span>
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

      <Section icon={<NotebookPen className="h-4 w-4" />} title="Prep note" delay={120}>
        <textarea
          data-testid="input-prep-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Your notes, questions to ask, or topics to review."
          className="w-full min-h-[110px] rounded-xl bg-secondary/50 p-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
        />
        <button
          data-testid="button-save-note"
          disabled={note === item.prepNote || update.isPending}
          onClick={() => send({ prepNote: note }, "Prep note saved")}
          className="mt-2 h-10 px-4 rounded-full bg-secondary text-secondary-foreground text-sm font-semibold disabled:opacity-40"
        >
          Save note
        </button>
      </Section>

      <Section icon={<Quote className="h-4 w-4" />} title="Candidate excerpts" delay={150}>
        {item.excerpts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No excerpts captured.</p>
        ) : (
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

      <Section icon={<Info className="h-4 w-4" />} title="Why was this imported?" delay={180}>
        <p className="text-sm text-muted-foreground" data-testid="text-import-reason">{item.importReason}</p>
      </Section>

      <Section icon={<FileText className="h-4 w-4" />} title="Original paste" delay={200}>
        <pre data-testid="text-raw-invite" className="whitespace-pre-wrap break-words font-mono-ui text-xs leading-relaxed rounded-xl bg-muted/60 p-3 max-h-72 overflow-auto">
          {item.rawInvite}
        </pre>
      </Section>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button data-testid="button-delete-item" className="w-full h-12 text-destructive font-semibold rounded-full hover:bg-destructive/5">
            Delete item
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent className="rounded-3xl max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this item?</AlertDialogTitle>
            <AlertDialogDescription>The item, its original paste and your prep note will be removed. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep</AlertDialogCancel>
            <AlertDialogAction
              data-testid="button-confirm-delete"
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (demo.isDemo) {
                  demo.deleteItem(id);
                  toast({ title: "Item deleted" });
                  onDeleted?.();
                  return;
                }
                del.mutate(
                  { id },
                  {
                    onSuccess: () => {
                      invalidate();
                      toast({ title: "Item deleted" });
                      onDeleted?.();
                    },
                    onError: () => toast({ title: "Could not delete", variant: "destructive" }),
                  },
                );
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Section({ icon, title, children, delay }: { icon: React.ReactNode; title: string; children: React.ReactNode; delay: number }) {
  return (
    <section className="rise surface p-4" style={{ animationDelay: `${delay}ms` }}>
      <h3 className="flex items-center gap-2 text-sm font-semibold mb-3">
        <span className="h-7 w-7 rounded-lg tonal grid place-items-center text-primary">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}
