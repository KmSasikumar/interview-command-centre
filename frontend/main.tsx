import React, { useState, useEffect, Fragment } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Settings as Gear,
  Plus,
  ChevronRight,
  Bell,
  CalendarDays,
} from "lucide-react";
import {
  api,
  choices,
  dates,
  first,
  flag,
  labels,
  message,
  title,
  type Detail,
  type Item,
  type Reminder,
} from "./model";
import { duration, format, group, quiet } from "./time";
import { Paste, ItemDetail } from "./forms";
import { Setup, Settings } from "./settings";
import "./style.css";

const home = "Interview Command Centre",
  missing = "Needs a date",
  detail = "Item detail",
  paste = "Paste Inbox",
  setup = "Set up Interview Command Centre";
type Screen = { name: string; id?: number; review?: boolean };
function App() {
  const [screen, set] = useState<Screen>(() =>
    localStorage.iccSetup ? (history.state ?? { name: home }) : { name: setup },
  );
  const [created, save] = useState<Detail>();
  const [filters, filter] = useState<Record<string, string>>({});
  const [demo, setDemo] = useState<boolean>();
  const [tick, refresh] = useState(0);
  const [reminders, remind] = useState<Reminder[]>([]);
  const [problem, warn] = useState("");
  useEffect(() => {
    history.replaceState(screen, "");
    window.onpopstate = (e) => set(e.state ?? { name: home });
    const update = () => {
      if (!document.hidden) refresh((n) => n + 1);
    };
    window.onfocus = update;
    document.onvisibilitychange = update;
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (demo === undefined)
      api("config")
        .then((c) => setDemo(c.demo))
        .catch(() => {});
    let active = true;
    api("reminders")
      .then((r) => {
        if (active) {
          remind(r.reminders);
          warn("");
        }
      })
      .catch((e) => {
        if (active) warn(message(e, "Reminders unavailable."));
      });
    return () => {
      active = false;
    };
  }, [tick, screen]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);
  function go(name: string, id?: number, replace = false) {
    const next = { name, id, review: screen.name === missing };
    if (replace) history.replaceState(next, "");
    else history.pushState(next, "");
    set(next);
  }
  const back = () => history.back();
  const name = screen.name;
  return (
    <>
      <header>
        {name !== home && name !== setup && (
          <button aria-label="Back" onClick={back}>
            <ArrowLeft />
          </button>
        )}
        <h1>{name}</h1>
        {name === home && (
          <button
            className="gear"
            aria-label="Settings"
            onClick={() => go("Settings")}
          >
            <Gear />
          </button>
        )}
      </header>
      <main key={name}>
        {demo && (
          <div className="strip">
            Demo only. Paste fictional invites — saved data can be lost.
          </div>
        )}
        {name === setup ? (
          <Setup
            finish={() => {
              localStorage.iccSetup = "1";
              go(home, undefined, true);
            }}
          />
        ) : name === "Settings" ? (
          <Settings
            reset={() => {
              save(undefined);
              filter({});
              remind([]);
            }}
          />
        ) : name === paste ? (
          <Paste
            ready={demo !== undefined}
            retry={() => refresh(tick + 1)}
            saved={(item) => {
              save(item);
              go(detail, item.id, true);
            }}
          />
        ) : name === detail ? (
          <ItemDetail
            id={screen.id!}
            review={screen.review}
            initial={created?.id === screen.id ? created : undefined}
            changed={() => {
              save(undefined);
              refresh(tick + 1);
            }}
            back={back}
          />
        ) : (
          <>
            {name === home && (
              <>
                <div className="filters">
                  {Object.keys(choices).map((key) => {
                    const k = key as keyof typeof choices;
                    return (
                      <select
                        key={k}
                        aria-label={labels[k]}
                        value={filters[k] || ""}
                        onChange={(e) => {
                          const f = { ...filters };
                          if (e.target.value) f[k] = e.target.value;
                          else delete f[k];
                          filter(f);
                        }}
                      >
                        <option value="">{labels[k]}</option>
                        {choices[k].map((x) => (
                          <option value={x} key={x}>
                            {title(x)}
                          </option>
                        ))}
                      </select>
                    );
                  })}
                </div>
                <div className="row">
                  <button className="pill" onClick={() => go(missing)}>
                    {missing}
                    <ChevronRight size={16} />
                  </button>
                  {Object.keys(filters).length > 0 && (
                    <button onClick={() => filter({})}>Clear filters</button>
                  )}
                </div>
                {problem && (
                  <p role="alert">
                    {problem}{" "}
                    <button onClick={() => refresh(tick + 1)}>Retry</button>
                  </p>
                )}
                <button className="primary fab" onClick={() => go(paste)}>
                  <Plus size={21} />
                  Paste invite
                </button>
              </>
            )}
            <List
              review={name === missing}
              query={
                name === missing
                  ? "view=missing"
                  : new URLSearchParams(filters).toString()
              }
              tick={tick}
              reminders={reminders}
              open={(id) => {
                save(undefined);
                go(detail, id);
              }}
            />
          </>
        )}
      </main>
    </>
  );
}
function List({
  review,
  query,
  tick,
  reminders,
  open,
}: {
  review: boolean;
  query: string;
  tick: number;
  reminders: Reminder[];
  open: (id: number) => void;
}) {
  const [items, set] = useState<Item[]>(),
    [error, fail] = useState(""),
    [attempt, retry] = useState(0);
  const [dismissed, dismiss] = useState(false);
  useEffect(() => {
    let active = true;
    api("items?" + query)
      .then((r) => {
        if (active) {
          set(r.items);
          fail("");
        }
      })
      .catch((e) => {
        if (active) fail(message(e, "Could not load items."));
      });
    return () => {
      active = false;
    };
  }, [query, tick, attempt]);
  if (error)
    return (
      <p role="alert">
        {error} <button onClick={() => retry(attempt + 1)}>Retry</button>
      </p>
    );
  if (!items) return <p>{review ? "Loading items…" : "Loading…"}</p>;
  if (!items.length)
    return (
      <section className="empty">
        <CalendarDays />
        <h2>
          {review
            ? "No items need a date or have other missing facts."
            : query
              ? "No items match these filters."
              : "No interviews or assessments yet."}
        </h2>
      </section>
    );
  const now = Date.now();
  const today = items.some(
    (i) =>
      i.type === "interview" &&
      [i.eventAt, i.deadlineAt].some((t) => group(t, now) === "Today"),
  );
  return (
    <div className="list">
      {items.map((item, index) => {
        const heading = group(item.timelineAt, now);
        const done = ["done", "offer", "rejected"].includes(item.status || "");
        const focus = first(item);
        const due = reminders.find(
          (r) =>
            r.itemId === item.id && r.due && Date.parse(r.deadlineAt) > now,
        );
        const card = (
          <button
            className={
              "card " +
              (!index && (review || heading === "Overdue")
                ? "priority " + (review ? "" : "glow")
                : "")
            }
            onClick={() => open(item.id)}
          >
            <div className="row">
              <h2>{item.company || "Missing company"}</h2>
              {review ? (
                <ChevronRight size={18} />
              ) : (
                item.status && (
                  <span className={"tag " + item.status}>
                    {title(item.status)}
                  </span>
                )
              )}
            </div>
            <small>
              {[item.role, item.type, item.channel]
                .filter(Boolean)
                .join(" · ") || "Original paste evidence"}
            </small>
            {dates.map((f) => {
              const value = item[f],
                ms = value ? Date.parse(value) - now : 0;
              if (
                !value &&
                (!item.missingFields.includes(f) || (review && focus === f))
              )
                return null;
              return (
                <Fragment key={f}>
                  <div>
                    {labels[f]} · {value ? format(value) : flag(item, f)}
                  </div>
                  {value && (
                    <strong
                      className={
                        "tag " +
                        (ms <= 0
                          ? "late"
                          : group(value, now) === "Today"
                            ? "today"
                            : "future")
                      }
                    >
                      {ms <= 0
                        ? (f === "eventAt" ? "Time" : "Deadline") + " reached"
                        : duration(ms) + " remaining"}
                    </strong>
                  )}
                </Fragment>
              );
            })}
            {review && focus && (
              <>
                <b className="strip">
                  {labels[focus]} · {flag(item, focus)}
                </b>
                {item.evidence[focus].candidates.map((c) => (
                  <div className="candidate" key={c.text}>
                    {c.text}
                    {focus.endsWith("At") && (
                      <small>
                        {c.value
                          ? format(c.value) + " · " + c.value
                          : /^\D+day/i.test(c.text)
                            ? "Calendar date and time zone required"
                            : /\d\s*(?:am|pm)$/i.test(c.text)
                              ? "Missing time zone"
                              : "Confirm date, time and time zone"}
                      </small>
                    )}
                  </div>
                ))}
              </>
            )}
            {due && (
              <b className="strip">
                <Bell size={16} />
                Reminder · Deadline in{" "}
                {duration(Date.parse(due.deadlineAt) - now)}
              </b>
            )}
            <div className="tags">
              {item.missingFields
                .filter((f) => f !== "company" && !f.endsWith("At"))
                .map((f) => (
                  <span key={f} className="tag">
                    Missing {labels[f].toLowerCase()}
                  </span>
                ))}
            </div>
          </button>
        );
        return (
          <Fragment key={item.id}>
            {!review &&
              (!index ||
                heading !== group(items[index - 1].timelineAt, now)) && (
                <h3 className={heading === "Overdue" ? "danger" : ""}>
                  {heading}
                </h3>
              )}
            {done && !review ? (
              <details className="done">
                <summary>Done · {item.company || "Missing company"}</summary>
                {card}
              </details>
            ) : (
              card
            )}
          </Fragment>
        );
      })}
      {!review &&
        !dismissed &&
        (today ||
          !quiet(
            now,
            localStorage.iccStart || "23:00",
            localStorage.iccEnd || "07:00",
          )) && (
          <section className="row">
            <div>
              <h2>Companion check-in</h2>Any new invites to paste?
            </div>
            <button onClick={() => dismiss(true)}>Dismiss</button>
          </section>
        )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
