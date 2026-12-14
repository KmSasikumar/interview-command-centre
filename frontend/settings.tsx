import React, { useState } from "react";
import {
  Bell,
  Clock,
  Download,
  Moon,
  Trash2,
  ClipboardList,
  CalendarDays,
} from "lucide-react";
import { api } from "./model";
import { Confirm } from "./forms";
export function Setup({ finish }: { finish: () => void }) {
  return (
    <>
      <section className="priority">
        <h2>Before you paste an invite</h2>
        <p>
          Interview Command Centre keeps the original text, extracted facts and
          prep notes in this server’s database. Anyone with access to the app
          can see them.
        </p>
        <p>
          This web app uses manual paste. It cannot read your notifications or
          inbox.
        </p>
      </section>
      <ol>
        {[
          [
            "Paste an invite",
            "Copy the message from any channel. Choose the channel if you know it.",
          ],
          [
            "Check the details",
            "Review the original text and confirm missing dates or links. Times display in Asia/Kolkata.",
          ],
          [
            "Follow your timeline",
            "Keep the app open for deadline reminders. Add prep notes and update your status as you go.",
          ],
        ].map(([heading, text], i) => (
          <li key={heading}>
            <i>{i + 1}</i>
            <small>Step {i + 1} of 3</small>
            <h2>{heading}</h2>
            {text}
          </li>
        ))}
      </ol>
      <button className="primary" onClick={finish}>
        Continue with manual paste
      </button>
    </>
  );
}
export function Settings({ reset }: { reset: () => void }) {
  const [confirm, ask] = useState(false),
    [status, say] = useState(""),
    [busy, wait] = useState(false);
  const [start, from] = useState(localStorage.iccStart || "23:00"),
    [end, to] = useState(localStorage.iccEnd || "07:00");
  async function action(remove: boolean) {
    ask(false);
    wait(true);
    say(remove ? "Deleting your data…" : "Exporting…");
    try {
      if (remove) {
        await api("data", "DELETE");
        for (const k of ["iccSetup", "iccStart", "iccEnd"])
          localStorage.removeItem(k);
        from("23:00");
        to("07:00");
        reset();
        say("Your ICC-managed data was deleted.");
      } else {
        const blob = new Blob([JSON.stringify(await api("export"), null, 2)], {
          type: "application/json",
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "icc-export.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        say("Export saved.");
      }
    } catch {
      say(
        remove
          ? "Could not delete all your data."
          : "Could not export your data.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="settings">
      <section className="priority">
        <h2>Notification capture</h2>
        <div className="pref">
          <Bell />
          Manual paste only
        </div>
        <div className="pref">
          <ClipboardList />
          Android listener unavailable on the web
        </div>
        <div className="pref">
          <CalendarDays />
          Companion check-in · Timeline only
        </div>
      </section>
      <section>
        <div className="pref">
          <Moon />
          Quiet hours · Asia/Kolkata
        </div>
        <div className="row">
          {["Start", "End"].map((key, i) => (
            <label key={key}>
              {key}
              <input
                type="time"
                value={i ? end : start}
                onChange={(e) => {
                  if (!e.target.value) return;
                  try {
                    localStorage.setItem("icc" + key, e.target.value);
                    (i ? to : from)(e.target.value);
                  } catch {
                    say("Could not save this setting.");
                  }
                }}
              />
            </label>
          ))}
        </div>
        <small>
          Check-ins pause during quiet hours unless an interview is due today.
          Set equal times to turn quiet hours off.
        </small>
        <div className="pref">
          <Clock />
          Reminder lead time · 24 hours
        </div>
      </section>
      <section>
        <button disabled={busy} className="pref" onClick={() => action(false)}>
          <Download />
          Export my data
        </button>
        <button
          disabled={busy}
          className="pref danger"
          onClick={() => ask(true)}
        >
          <Trash2 />
          Delete my data
        </button>
      </section>
      <p role="status">{status}</p>
      {confirm && (
        <Confirm bulk close={() => ask(false)} confirm={() => action(true)} />
      )}
    </div>
  );
}
