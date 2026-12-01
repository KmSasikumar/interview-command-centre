# Day 1 · Screen inventory and navigation

1 Dec 2026 · Interview Command Centre

One native Android app in Kotlin and Jetpack Compose. The Stage 3 backend is a server built fresh against the Stage 2 contract. Use a light theme, a top app bar, single-column lists and standard Material 3 components only. The navigation pattern (including bottom navigation vs. navigation rail) is **to decide in Day 2–3 layout work**. Where the sources specify a control's function but no exact label, the wireframes use a descriptive caption. Final copy for those controls and for empty, loading and recovery states is **to decide in Day 2–3 layout work**.

## Timeline (home)

- **Purpose and contents.** One list with company, role, channel, type, status, labelled event time and deadline (both visible when supplied), countdowns, missing-fact labels such as “Missing link” and due in-app reminders. Filter by channel, status or type. Each filter takes one enum value and the API combines active filters with AND. Include entry points for Paste Inbox, Needs a date and Settings.
- **Order and time.** Use API order: ascending `timelineAt = deadlineAt ?? eventAt`, ties by item ID, undated rows last. The app plan adds Today, Overdue above Today and collapsed Done. How those groups are presented while preserving Stage 2 order is **to decide in Day 2–3 layout work**. Display confirmed times in `Asia/Kolkata`, refresh countdowns at least once per minute, round up to the minute, then show “Time reached” for events or “Deadline reached” for deadlines. Passing an instant leaves status as recorded. Show a due reminder while its deadline is still in the future. Eligible deadlines get one reminder at a fixed 24-hour lead, excluding `done`, `offer` and `rejected`.
- **Actions and API.** Open a row or one of the entry points. Read `GET /api/items` with optional `channel`, `status`, `type` and default `view=all`. Read `GET /api/reminders` on load, focus, after item mutations and once per minute while visible. Reminder delivery is in-app while open.
- **States.** Loading, empty timeline or filter result, and list or reminder fetch error. Keep missing values blank with visible flags. Undated items have no countdown. In the Friday 3 PM case, the row is undated until the user supplies the calendar date and time zone. “Missing link” remains after the time is resolved, and status is never advanced by that edit.
- **Wireframe reference.** At a fictional clock of 19 May 2031, 18:00 Asia/Kolkata, Violet Lantern Works is past its event time, Paper Comet Labs has exactly 24 hours left on its deadline and its reminder is due, and Indigo Teacup Studio remains undated. All three use the Stage 2 worked examples.
- **Source.** `stage-2-design.md` §1 enums, §2 list and reminder contract, §3 Timeline and named case, §4 Deadlines and countdowns and In-app reminders, §5 worked examples. Additions: `app-plan-30nov.md` §2 Today, Overdue and Done and `design-plan-30nov.md` §§3–4 loading, empty and error states. The Day 1 brief specifies the entry points.

## Paste Inbox

- **Purpose and controls.** Textarea for the raw invite (`rawText`), optional five-channel selector (`gmail`, `linkedin`, `indeed`, `internshala`, `whatsapp`) and save action. Keep the selector blank until chosen. Preserve the submitted text verbatim, including whitespace and line endings.
- **Actions and API.** Paste, optionally select a known channel, then save with `POST /api/items` and open the returned item detail on success. The submitted text must contain a non-whitespace character and be 1–20,000 Unicode code points, without NUL.
- **States.** Empty textarea and unset selector at entry, loading on submission, and validation or request error with the typed paste retained for correction. A successful save may have zero extracted facts. In the Friday 3 PM case, the paste can be saved as supplied and the unresolved time appears as evidence in detail.
- **Source.** `stage-2-design.md` §1 channel enum and raw paste, §2 create and validation, §3 Inbox paste and named case, §5 parser evidence. Addition: `design-plan-30nov.md` §§3–4 loading state.

## Item detail + prep notes

- **Purpose and fields.** Company and role in the header. Show company, role, event time (`eventAt`), deadline (`deadlineAt`), link, status, channel and type, plus source labels (`parser` / `user` when present), candidate excerpts in paste order, original paste (verbatim plain text) and an editable prep note (`prepNote`, up to 2,000 Unicode code points). Offer a clickable link only for a validated stored HTTP(S) URL. Date entry shows the time zone for confirmation before converting to UTC. Channel uses the five Paste Inbox choices. Type uses `interview`, `assessment`, `screening`. The status selector presents Applied → Invite → Scheduled → Done → Offer / Rejected. The user can correct, skip or clear status.
- **Actions and API.** Read `GET /api/items/:id` when opening existing detail. Use the create response on the post-save path. Confirm a complete candidate, supply or clear a fact, update status or save or clear a prep note with `PATCH /api/items/:id`. Null clears a field or note, omitted keys keep their values, and a confirmed candidate becomes user-supplied. Delete with `DELETE /api/items/:id`. Back returns to the previous screen. The destination after deletion is **to decide in Day 2–3 layout work**.
- **States.** Loading, item unavailable (404) or read/write error, blank prep note until entered, and blank unknown values. Mark uncertain fields “Needs confirmation” and fields without supporting candidates “Missing” where the field is flagged. A null-valued candidate requires manual completion. In the Friday 3 PM case, show the excerpt “Friday 3 PM” with a null candidate value. Keep event time blank until the calendar date and time zone are supplied. Keep the link blank with “Missing link” and preserve status, including a blank status if none was supplied.
- **Source.** `stage-2-design.md` §§1–2 fields, enums, evidence and API, §3 Item detail + prep notes and named case, §4 Deadlines and countdowns, §5 parser and URL rules. Additions: `design-plan-30nov.md` §§3–4 company/role header and general states.

## Needs a date / missing facts

- **Purpose and contents.** Use the same Timeline item rows with the fields that need attention. Show blank values alongside their flags and indicate uncertainty where it explains why a field is blank. The list includes any null company, role, link, status, channel or type, a missing assessment deadline, an interview, screening or unknown type with neither date, and either date field with candidate ambiguity. An otherwise optional absent date stays blank without a flag.
- **Actions and API.** Read `GET /api/items?view=missing`. Open an item at the missing field to review its paste or supply a confirmed fact using Item detail. Which field receives focus when several are missing is **to decide in Day 2–3 layout work**.
- **States.** Loading, no matching items, fetch error, or a row with one or more missing or uncertain fields. A row leaves once all flagged facts are resolved. The Friday 3 PM item stays here even after resolving the event time while the link or any other required fact is missing.
- **Source.** `stage-2-design.md` §2 `missingFields` and `view=missing`, §3 Needs a date / missing facts and named case. Additions: `design-plan-30nov.md` §§3–4 reasons for missing facts and general states.

## Settings

- **Purpose and controls.** Battery status (app use over the last 24 hours and current mode), battery saver toggle, upload on mobile data toggle (default on, off waits for Wi-Fi), quiet hours, Notification Access status, battery optimisation state and listener connection with one-tap fixes. Include “Why was this imported?” with the matching rule and local audit history, “delete my data”, data export from the supporting Settings plan and the fixed 24-hour in-app reminder lead time. Export scope and format, deletion scope and confirmation, and the exact health display are **to decide in Day 2–3 layout work**. The “prompt” action generates the AI handoff under the app plan. Its placement is **to decide in Day 2–3 layout work**. Settings is the specified location for ingest-token rotation, followed by regenerating the prompt if AI ingest ships.
- **Health and states.** Show permission and listener state, last notification seen, last successful upload and last acknowledged heartbeat age. Stale listener state is UNKNOWN. Normal heartbeat requests are hourly, or every two hours with saver enabled. Saver stretches the silence thresholds (the supporting sketch gives 4–6 hours in saver mode). The normal/saver/quiet-hours threshold table is **to decide in Day 2–3 layout work**. Matched uploads still follow the selected connectivity policy. Show offline bounds from last acknowledgement to next observation when available. Escalation can surface a visible capture-gap warning. Re-checks are best effort and any check-in is subject to quiet hours (11 PM–7 AM unless an interview is due today). Catch-up can only sweep still-active notifications and flush the queue. Include loading and errors for status reads or actions, the empty import log and missing observations (blank times until observed).
- **API.** Stage 2 defines no settings, heartbeat, data export, bulk delete or notification-upload route. `DELETE /api/items/:id` is the single-item action in Item detail. `POST /api/ai-ingest` is a **Stage 3 addition** called by the scheduled agentic AI every 2–3 hours, conditional on the provider gate. The Stage 2 contract does not define an endpoint for rotating its credential.
- **Source.** `stage-2-design.md` §§2 and 4 single-item API and fixed reminders. Additions: `app-plan-30nov.md` §§2–3 and 6 Android Settings and AI connection, `design-plan-30nov.md` §§3–4, 7–8 and 14 Settings, states, ingest and corrected health behaviour, `notification-companion-design.md` Battery conservation + settings screen, Heartbeat, Offline detection, Escalation ladder, Catch-up on reconnect and Privacy. Apply the notification document's correction header for offline bounds and check-ins.

## Onboarding

- **Purpose and controls.** First-run visual guide: install APK → “Allow restricted settings” for Android 13+ sideloading where required → grant Notification Access. Show the prominent disclosure before requesting access. Explain that the listener checks supported WhatsApp and Internshala notifications on device, that only matched job fields and a short excerpt leave the phone, and that raw notifications and unrelated content stay on device. For observed OEM background failures, guide the user through battery Unrestricted, Autostart and locking the app in Recents where applicable.
- **Actions and states.** Follow platform steps, grant access or use the guided fix if it fails, and continue to Timeline. Manual paste stays available if access is missing. Show missing permission, disconnected listener or setup error when applicable, and leave last-observed or uploaded values blank before the first observation. Progress copy and the precise finish/skip interaction are **to decide in Day 2–3 layout work**.
- **API.** The permission steps use Android settings. Stage 2 defines no onboarding or device-enrolment endpoint. Timeline performs its own item and reminder reads upon entry.
- **Source.** `stage-2-design.md` §2 API boundary. Additions: `app-plan-30nov.md` §§2–3 and 5 first-run, Android architecture and APK path, `design-plan-30nov.md` §§3–4, 7 and 14 notification guide, general states and access failure fallback, `notification-companion-design.md` Keeping it alive, Privacy and correction header.

## Navigation flow

| From | To | Trigger |
| --- | --- | --- |
| Onboarding | Timeline | Finish first-run guidance. Timeline and manual paste are available if notification setup fails. |
| Timeline | Paste Inbox | Choose the paste/add action. |
| Timeline | Item detail + prep notes | Open an item row. |
| Timeline | Needs a date | Select “Needs a date”. |
| Timeline | Settings | Open Settings from the home screen. |
| Paste Inbox | Item detail + prep notes | Save succeeds and returns the created item. |
| Item detail + prep notes | Previous screen | Use Back. |
| Needs a date | Item detail + prep notes | Open the item at the missing field. |
