import { useState } from "react";
import { Link } from "wouter";
import { CalendarCheck2, Loader2, ArrowUpRight, Clock } from "lucide-react";
import { useListNeedsReviewItems, getListNeedsReviewItemsQueryKey, useUpdateItem, type InterviewItem, type InterviewItemUpdate } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useDemo } from "@/lib/demo-context";
import { fromLocalInput, isDone, itemDisplayMeta, Shell, BackBar, FlagBadge, Empty, SkeletonCards, ErrorCard, useInvalidateItems } from "@/lib/ui";

function ReviewCard({ it, i }: { it: InterviewItem; i: number }) {
  const [company, setCompany] = useState(it.company ?? "");
  const [role, setRole] = useState(it.role ?? "");
  const [event, setEvent] = useState("");
  const [link, setLink] = useState("");
  const demo = useDemo();
  const update = useUpdateItem();
  const invalidate = useInvalidateItems();
  const { toast } = useToast();
  const meta = itemDisplayMeta(it);
  const excerpt = it.excerpts.find((e) => /date|time|event|deadline/i.test(e.field)) ?? it.excerpts[0];

  const hasChanges =
    Boolean(event) ||
    Boolean(link.trim()) ||
    (!meta.hasCompany && Boolean(company.trim())) ||
    (!meta.hasRole && Boolean(role.trim()));

  const save = () => {
    const data: InterviewItemUpdate = {};
    if (!meta.hasCompany && company.trim()) data.company = company.trim();
    if (!meta.hasRole && role.trim()) data.role = role.trim();
    if (event) data.eventTime = fromLocalInput(event);
    if (link.trim()) data.selectedLink = link.trim();
    if (!Object.keys(data).length) return;
    if (demo.isDemo) {
      demo.updateItem(it.id, data);
      toast({ title: "Resolved", description: `${data.company ?? it.company ?? "Entry"} updated.` });
      return;
    }
    update.mutate(
      { id: it.id, data },
      {
        onSuccess: () => {
          invalidate(it.id);
          toast({ title: "Resolved", description: `${data.company ?? it.company ?? "Entry"} updated.` });
        },
        onError: () => toast({ title: "Could not save", variant: "destructive" }),
      },
    );
  };

  return (
    <article data-testid={`card-review-${it.id}`} className="rise surface p-4" style={{ animationDelay: `${i * 60}ms` }}>
      <div className="flex justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold truncate">{meta.title}</p>
          <p className="text-sm text-muted-foreground truncate">{meta.subtitle}</p>
        </div>
        <Link href={`/items/${it.id}`} data-testid={`link-open-${it.id}`} className="h-9 w-9 shrink-0 grid place-items-center rounded-full bg-secondary text-secondary-foreground">
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">{it.missingFlags.map((f) => <FlagBadge key={f} flag={f} />)}</div>
      {excerpt && <blockquote className="mt-3 border-l-2 border-primary/40 pl-3 text-sm text-muted-foreground">{excerpt.text}</blockquote>}

      {(!meta.hasCompany || !meta.hasRole) && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {!meta.hasCompany && (
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Company</label>
              <input
                data-testid={`input-company-${it.id}`}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Confirm company name"
                className="mt-1 w-full h-11 rounded-xl bg-secondary/50 px-3 outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          )}
          {!meta.hasRole && (
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Role</label>
              <input
                data-testid={`input-role-${it.id}`}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Confirm role title"
                className="mt-1 w-full h-11 rounded-xl bg-secondary/50 px-3 outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          )}
        </div>
      )}

      <div className="mt-4 rounded-2xl bg-[hsl(254_60%_95%)] p-3 ring-2 ring-primary/30">
        <label className="flex items-center justify-between text-xs font-bold text-primary uppercase tracking-wider">
          <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Event time</span>
          <span className="font-normal normal-case tracking-normal text-muted-foreground">{it.eventTime ? "Set" : "Needs date"}</span>
        </label>
        <input
          type="datetime-local"
          data-testid={`input-event-${it.id}`}
          value={event}
          onChange={(e) => setEvent(e.target.value)}
          className="mt-2 w-full h-11 rounded-xl bg-card px-3 outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>
      {!it.selectedLink && (
        <div className="mt-3">
          <label className="text-xs font-semibold text-muted-foreground">Link</label>
          <input
            data-testid={`input-link-${it.id}`}
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="Paste the meeting or test link"
            className="mt-1.5 w-full h-11 rounded-xl bg-secondary/50 px-3 outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      )}
      <button
        data-testid={`button-save-review-${it.id}`}
        onClick={save}
        disabled={!hasChanges || update.isPending}
        className="mt-4 w-full h-11 rounded-full bg-primary text-primary-foreground font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-40 transition active:scale-[0.98]"
      >
        {update.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save
      </button>
    </article>
  );
}

export default function NeedsDate() {
  const demo = useDemo();
  const query = useListNeedsReviewItems({ query: { enabled: !demo.isDemo, queryKey: getListNeedsReviewItemsQueryKey() } });
  const demoData = demo.isDemo
    ? demo.items.filter((it) => !isDone(it.status) && ((it.missingFlags?.length ?? 0) > 0 || (!it.eventTime && !it.deadline)))
    : undefined;
  const data = demo.isDemo ? demoData : query.data;
  const isLoading = demo.isDemo ? false : query.isLoading;
  const isError = demo.isDemo ? false : query.isError;
  const refetch = query.refetch;
  return (
    <Shell>
      <BackBar title="Needs a date" />
      <p className="px-5 -mt-1 mb-3 text-sm text-muted-foreground">Fill only what you know. Anything left unconfirmed stays flagged.</p>
      {isLoading ? (
        <SkeletonCards />
      ) : isError ? (
        <ErrorCard onRetry={() => refetch()} />
      ) : !data?.length ? (
        <Empty icon={<CalendarCheck2 className="h-7 w-7" />} title="Everything has a date" body="No items are waiting on a missing time, link, or confirmation." />
      ) : (
        <div className="px-4 space-y-3">{data.map((it, i) => <ReviewCard key={it.id} it={it} i={i} />)}</div>
      )}
    </Shell>
  );
}
