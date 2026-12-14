import React, { useState, useEffect, useRef } from "react";
import {
  api,
  choices,
  first,
  flag,
  labels,
  message,
  title,
  type Detail,
  type Field,
} from "./model";
import { format } from "./time";
export function Paste({
  ready,
  retry,
  saved,
}: {
  ready: boolean;
  retry: () => void;
  saved: (item: Detail) => void;
}) {
  const [rawText, text] = useState(""),
    [channel, pick] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  async function submit() {
    if (!rawText.trim()) return fail("Paste the invite text.");
    if ([...rawText].length > 20000)
      return fail("Invite must be 20,000 characters or fewer.");
    if (rawText.includes("\0"))
      return fail("Invite contains an unsupported character.");
    wait(true);
    try {
      saved(
        (await api("items", "POST", { rawText, channel: channel || null }))
          .item,
      );
    } catch (e) {
      fail(
        message(
          e,
          "Could not save the invite. Check Timeline before trying again.",
        ),
      );
      wait(false);
    }
  }
  return (
    <div className="paste">
      <section className="priority">
        <label>
          <h2>Raw invite</h2>
          <textarea
            disabled={busy}
            value={rawText}
            onPaste={(e) => {
              const area = e.currentTarget;
              if (
                area.selectionStart === 0 &&
                area.selectionEnd === area.value.length
              ) {
                e.preventDefault();
                text(e.clipboardData.getData("text/plain"));
              }
            }}
            onChange={(e) => text(e.target.value)}
          />
        </label>
      </section>
      <section>
        <h2>Channel (optional)</h2>
        {choices.channel.map((c) => (
          <button
            className={"option " + (channel === c ? "chosen" : "")}
            disabled={busy}
            aria-pressed={channel === c}
            key={c}
            onClick={() => pick(channel === c ? "" : c)}
          >
            {c}
            {channel === c ? " ✓" : ""}
          </button>
        ))}
      </section>
      <footer>
        {error && <p role="alert">{error}</p>}
        {!ready && <button onClick={retry}>Checking setup… Retry</button>}
        <button className="primary" disabled={!ready || busy} onClick={submit}>
          {busy ? "Saving…" : "Save"}
        </button>
        <small>Saving opens Item detail + prep notes.</small>
      </footer>
    </div>
  );
}
export function Confirm({
  bulk = false,
  close,
  confirm,
}: {
  bulk?: boolean;
  close: () => void;
  confirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [typed, type] = useState("");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <h2>{bulk ? "Delete all ICC data?" : "Delete item?"}</h2>
      <p>
        {bulk
          ? "This permanently deletes your ICC records, queued data, audit and import records, caches and backups. Downloaded exports remain your responsibility."
          : "Delete this item, its original paste, evidence, prep note and reminder?"}
      </p>
      {bulk && (
        <label>
          Type DELETE to confirm
          <input value={typed} onChange={(e) => type(e.target.value)} />
        </label>
      )}
      <div className="row">
        <button onClick={close}>Cancel</button>
        <button
          className="danger"
          disabled={bulk && typed !== "DELETE"}
          onClick={confirm}
        >
          {bulk ? "Delete my data" : "Delete item"}
        </button>
      </div>
    </dialog>
  );
}
export function ItemDetail({
  id,
  initial,
  back,
  changed,
  review,
}: {
  id: number;
  initial?: Detail;
  back: () => void;
  changed: () => void;
  review?: boolean;
}) {
  const [item, set] = useState(initial),
    [note, write] = useState(initial?.prepNote || ""),
    [status, say] = useState(""),
    [attempt, retry] = useState(0);
  const [editing, edit] = useState<Field>(),
    [value, input] = useState(""),
    [zone, tz] = useState("+05:30"),
    [busy, wait] = useState(false),
    [confirm, ask] = useState(false);
  const path = "items/" + id;
  useEffect(() => {
    if (initial) return;
    api(path)
      .then(({ item }) => {
        set(item);
        write(item.prepNote || "");
        say("");
        if (review) {
          const f = first(item);
          if (f)
            requestAnimationFrame(() => document.getElementById(f)?.focus());
        }
      })
      .catch((e) => say(message(e, "Could not load this item.")));
  }, [attempt]);
  if (!item)
    return (
      <p>
        {status || "Loading item…"}
        {status && status !== "Item not found." && (
          <button onClick={() => retry(attempt + 1)}>Retry</button>
        )}
      </p>
    );
  async function save(body?: object) {
    wait(true);
    ask(false);
    try {
      const result = await api(path, body ? "PATCH" : "DELETE", body);
      changed();
      if (!body) return back();
      set(result.item);
      if ("prepNote" in body) write(result.item.prepNote || "");
      edit(undefined);
      say("Saved.");
    } catch (e) {
      say(
        message(
          e,
          body ? "Could not save your changes." : "Could not delete this item.",
        ),
      );
    } finally {
      wait(false);
    }
  }
  function start(f: Field) {
    edit(f);
    say("");
    tz("+05:30");
    const v = item![f];
    input(
      v && f.endsWith("At")
        ? new Date(Date.parse(v) + 19800000).toISOString().slice(0, -1)
        : v || "",
    );
  }
  function field(f: Field) {
    const { source, uncertain, candidates } = item!.evidence[f];
    const current = item![f],
      date = f.endsWith("At"),
      options = choices[f as keyof typeof choices];
    const shown = current
      ? date
        ? format(current)
        : options
          ? title(current)
          : current
      : flag(item!, f);
    const evidence = candidates.map((c) => (
      <button
        key={c.text}
        className="option"
        onClick={() => (c.value ? save({ [f]: c.value }) : start(f))}
      >
        ○ {c.text}
        {date && (
          <small>
            {c.value
              ? format(c.value)
              : "Enter the confirmed date, time and time zone."}
          </small>
        )}
      </button>
    ));
    return (
      <div className="field" key={f}>
        <button
          id={f}
          className="row"
          aria-label={"Edit " + labels[f]}
          onClick={() => start(f)}
        >
          {f === "company" ? (
            <h2>
              {current ||
                (uncertain
                  ? "Company · Needs confirmation"
                  : "Missing company")}
            </h2>
          ) : (
            <span>
              {labels[f]}
              {shown ? " · " + shown : ""}
            </span>
          )}
          <small>{source}　Edit</small>
        </button>
        {f === "link" && current && (
          <a href={current} target="_blank" rel="noreferrer">
            Open link
          </a>
        )}
        {uncertain ? (
          <>
            {evidence}
            <small>Confirmed choices use source “user”.</small>
          </>
        ) : (
          candidates.length > 0 && (
            <details>
              <summary>Evidence</summary>
              {evidence}
            </details>
          )
        )}
        {editing === f && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const instant = date ? new Date(value + zone) : null;
              if (instant && !Number.isFinite(instant.getTime()))
                return say("Request input is invalid.");
              save({ [f]: instant ? instant.toISOString() : value });
            }}
          >
            <label>
              {labels[f]}
              {options ? (
                <select
                  required
                  value={value}
                  onChange={(e) => input(e.target.value)}
                >
                  <option value=""></option>
                  {options.map((x) => (
                    <option value={x} key={x}>
                      {title(x)}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  required
                  type={date ? "datetime-local" : "text"}
                  step="any"
                  value={value}
                  onChange={(e) => input(e.target.value)}
                />
              )}
            </label>
            {date && (
              <label>
                Confirm time zone
                <select value={zone} onChange={(e) => tz(e.target.value)}>
                  <option value="+05:30">Asia/Kolkata (UTC+05:30)</option>
                  <option value="Z">UTC</option>
                </select>
              </label>
            )}
            <div className="row">
              <button className="pill">Save</button>
              <button type="button" onClick={() => save({ [f]: null })}>
                {f === "status" ? "Clear status" : "Clear"}
              </button>
              <button type="button" onClick={() => edit(undefined)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }
  return (
    <fieldset disabled={busy}>
      <section className="priority">
        {(
          [
            "company",
            "role",
            "eventAt",
            "deadlineAt",
            "channel",
            "type",
            "status",
          ] as Field[]
        ).map(field)}
      </section>
      <section>{field("link")}</section>
      <section>
        <h2>Original paste</h2>
        <small className="raw">{item.rawText}</small>
      </section>
      <label className="note">
        Prep note
        <textarea
          rows={2}
          value={note}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <button
        className="primary"
        onClick={() =>
          [...note.trim()].length > 2000
            ? say("Prep note must be 2,000 characters or fewer.")
            : save({ prepNote: note.trim() ? note : null })
        }
      >
        Save prep note
      </button>
      <button className="danger center" onClick={() => ask(true)}>
        Delete item
      </button>
      {status && (
        <div className="notice" role="status">
          {status}
          <button onClick={() => say("")}>Dismiss</button>
        </div>
      )}
      {confirm && <Confirm close={() => ask(false)} confirm={() => save()} />}
    </fieldset>
  );
}
