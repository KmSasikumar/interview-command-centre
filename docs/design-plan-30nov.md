# ICC — Whole Design Plan — 30 Nov 2026

CORRECTION (owner, 30 Nov ~16:09–16:24 IST — supersedes the hackathon framing and the web/app split below): FORGET the Vibe Forge hackathon (13 Dec). The GFG 1-month challenge STANDS — 29 Nov–29 Dec, submit by Tue 29 Dec 2026 (corrected 16:14 IST; see docs/app-plan-30nov.md). **ALL APP, NO WEBSITE** — the whole ICC is the Android app; the 5 "web" screens in §3 are Android app screens, the design system is Material Design 3 throughout, there is no Vercel/Cloudflare frontend. The backend is built fresh in Codex and runs on a server so the app and the AI endpoint can reach it — a server, not a website. The Codex loophole loop is parked after round 3; the fork is moot.

Owner order: "as for the design first make the whole plan!"
Status: plan only — no build. Fork (Variant A fold Kimi in vs Variant B
build fresh in Codex) still undecided; this plan works under either variant.
Supporting document, NOT part of the evidence pack (GPT-only record rule).

CORRECTION (owner, 30 Nov ~15:43 IST): there is no separate "Android
companion app" — ICC IS one Android app, and notification reading, the
timeline, settings and battery screens are all features of that one app.
And there is no relationship with the AI companion and no API link — the
"AI companion" is just whatever AI the user already talks to (Muse,
Codex, Claude, any); the connection is sending our prompt to it. The
prompt is the bridge; the AI is interchangeable.

Built from: `docs/stage-2-design.md` (committed, b0a16ae), `docs/draft-plan-30nov.md`,
`docs/notification-companion-design.md`, `docs/research/companion-prompt.md`,
`docs/research/designer-comparison-30nov.md`,
`docs/research/deployment-comparison-30nov.md`.

## 1. What it is

**Interview Command Centre** — one timeline for every interview, assessment
and screening a fresher is juggling, across Gmail, LinkedIn, Indeed,
Internshala and WhatsApp. Tracking only: it never applies to jobs, never
tailors resumes, never sends messages for the user. **ICC is one Android
app** — the notification reading, the timeline, the settings and the
battery screens are all features of that one app, not separate pieces.

**User:** an Indian CS/engineering fresher (like the owner) with several
live processes at once, switching between WhatsApp, email and browser,
often on a cheap phone, under time pressure. He needs one glance to know:
what interview is next, what he knows, what is still missing, what to
prepare.

**The one-line promise:** "2–4 useful updates per day with eventual
delivery." Never "we catch every invite."

## 2. Design system (free tools — no hiring, nothing to buy)

- **Web:** Tailwind CSS + shadcn/ui (both $0, MIT). Figma Starter free for
  wireframes, tokens and review. v0 free tier for layout drafts (7
  messages/day). shadcn/ui free community Figma kit keeps what is drawn
  matching what gets coded.
- **Android companion:** Material Design 3, Jetpack Compose standard
  components only — no custom design work for the settings screen.
- **Shared visual vocabulary:** neutral surfaces, one accent colour, one
  semantic warning/error set, one type scale, one spacing scale. One token
  sheet (colour / type / spacing / radius) implemented separately through
  shadcn/Tailwind on web and Material 3 patterns on Android.
- **Rule:** "existing primitive first." If a control can be made from a
  shadcn primitive with modest Tailwind styling, keep it. No bespoke date
  pickers, no custom tables, no arbitrary spacing, no drag-and-drop.
- **Do not mix** shadcn, MUI and Chakra in one interface.

## 3. Screens

### Web — 5 screens

| # | Screen | Purpose | Key contents |
|---|---|---|---|
| 1 | Paste Inbox | Capture | Big textarea, optional 5-channel selector, Parse action, loading + error states. After saving, opens item detail with extracted facts + evidence. |
| 2 | Timeline | The home screen | One list in date order with labelled event times and deadlines, countdowns, status badges (upcoming / urgent / done), in-app reminders. Undated section below dated rows. Filters by channel, status, type. |
| 3 | Item detail + prep notes | One interview, fully | Company/role header, date/time/link metadata, source labels, candidate excerpts, original paste (verbatim, plain text), editable prep note, status flow (Applied → Invite → Scheduled → Done → Offer / Rejected). |
| 4 | Missing facts | What needs him | Same rows filtered to items with missing fields; each row shows which fields are blank and why. Row leaves this view once all required facts are resolved. |
| 5 | Web settings | Control | Reminder lead times (24h), quiet hours, data export, delete all data. |

### ICC Android app — 2 more screens (same app, not a separate companion)

| # | Screen | Purpose | Key contents |
|---|---|---|---|
| 1 | Onboarding | First run | 3-step visual guide: install → "Allow restricted settings" (Android 13+ sideload step) → grant Notification Access, with the prominent disclosure of exactly what is read and what leaves the phone. |
| 2 | Settings (incl. battery) | Control + battery | Battery status (used last 24h, current mode); battery saver toggle (heartbeat every 2h instead of 1h, offline thresholds stretch to 4–6h — matched invites still upload instantly); upload-on-mobile-data toggle (default on); quiet hours; permissions status with one-tap fixes (notification access, battery optimisation, listener connected); "Why was this imported?" log; delete my data. |

The 5 web screens above are the same app's screens; the Android app is the
main surface and holds the timeline, intake, notification reading and
settings together.

## 4. States — every screen, every control

Loading, empty, error and missing-data states are designed, not left blank:
paste box keeps typed text on failure; timeline shows "Missing link" labels
instead of empty space; undated items show no countdown; a date candidate
with no value needs manual completion; item detail marks a field "Needs
confirmation" when uncertain and "Missing" when no candidate supports it.

**Named case:** a paste with only "Friday 3 PM" keeps that as evidence for
the event time with a null value — the time stays blank until the user
supplies the calendar date and time zone. The link stays blank with a
"Missing link" flag even after the time is resolved. Saving the time does
not mark the interview Scheduled.

## 5. The loop (how it works, end to end)

1. Recruiter sends a message — WhatsApp, Internshala, Gmail, LinkedIn, Indeed.
2. Phone shows a notification (or the email lands in Gmail).
3. Companion reads the notification on-device / Gmail is checked / paste is made.
4. Parser pulls out company, role, date, time, link — or marks "check this".
5. One timeline line appears, in date order, with link + prep notes.
6. Reminders fire 24h before (Stage 2 baseline — see §8; a 1h reminder is a
   post-baseline addition, not in the build).
7. He attends the interview / does the assessment.
8. Outcome recorded (done / selected / rejected / waiting) — by him, or the
   app asks. Feeds back into timeline and follow-ups.
9. Next message arrives — loop repeats.

## 6. Intake — 3 doors + WhatsApp

Five channels, but the app only goes to four places:

1. **Gmail** — covers Gmail itself PLUS LinkedIn, Indeed, Internshala and
   assessment portals, because they all send email notifications.
2. **Calendar / .ics** — meeting links and exact times. A meeting link
   arriving IS the update: attach it, mark the time confirmed, at once.
3. **The AI companion (v3 prompt)** — what the user told it in
   conversation, which lives nowhere else. It is a door of its own, not a
   checker of the other two. **The connection (owner, 30 Nov ~15:52 IST):**
   the user taps "prompt" in ICC and the app GENERATES the prompt —
   clear-cut instructions about what ICC is, what it wants, and how to
   communicate (endpoint URL + per-install ingest token + 2–3 hour
   schedule + strict format). The user gives that prompt ONCE, and only to
   an agentic AI that can create a scheduled job/task (e.g. ChatGPT Tasks,
   Gemini Scheduled Actions, an agent with scheduled work) — never to a
   random chat AI. The agentic AI creates the scheduled job inside itself:
   every 2–3 hours it checks Gmail / Calendar / the conversation and
   PUSHES the latest interview info to ICC's endpoint — like an agent
   sending scheduled updates to Slack. ICC's endpoint receives it,
   extracts the details and adds them accordingly. The prompt is given
   once; the job runs on its own after that. Names templated
   ({{user.name}}, {{user.degree}}, {{user.graduation}}, {{user.goal}}),
   filled from each user's sign-up. The endpoint is a Stage 3 addition:
   POST /api/ai-ingest, token-authenticated, which validates, parses,
   dedupes/merges and adds or updates items; uncertain items go to the
   "check this" queue.
4. **WhatsApp only** — the one channel with no email copy — via the ICC
   Android app's own notification reading, or paste.

**Dedupe / reconciliation:** the same interview arriving three ways (Gmail
+ WhatsApp + Internshala) merges into ONE entry (idempotent event IDs).
"Moved to Friday" updates the old entry, never adds a second. "Cancelled"
removes it. Relative dates ("tomorrow at 3") are parsed at capture time.

## 7. Notification reading (inside the ICC Android app — not a separate app)

- Event-driven NotificationListenerService — reacts, never polls. Package
  allowlist first (WhatsApp + verified Internshala package), then positive
  job matching on-device. Anything that does not match is dropped on the
  phone. Only extracted job fields leave the phone — never raw text, never
  personal chats, never banking or OTP.
- Full text is read (EXTRA_TEXT / EXTRA_BIG_TEXT) — there is NO 100-char
  Android cap (verified false 30 Nov). WhatsApp may still shorten/group on
  its side — must be measured on real devices.
- **Hourly heartbeat ping** carrying listener state: permission granted?
  listener connected? last notification seen? last upload? A plain "alive"
  is not enough — the listener can die silently while pings flow.
- **Offline detection:** the phone knows instantly when its internet goes
  off; the server only learns by absence and cannot tell "internet off"
  from "phone off" or "app killed". On reconnect the companion reports the
  exact offline window; the timeline shows the gap, not silence.
- **Flapping guard:** a 1-minute off/on is not offline. Only gaps over
  ~30 min count; shorter gaps are ignored.
- **Escalation ladder (one fix for all):** hourly ping → missed ping, server
  re-checks every 10 min for 2 h → at 2 h a probe message is sent, watch if
  the user reads it (if read, phone is fine, only the companion is dead) →
  no read, re-check every 5 min → continues 2+ h, trigger the offline flow:
  visible "companion silent since X" dashboard warning + catch-up run.
  Probe respects quiet hours (no 3 AM probing unless an interview is due
  today). The 10/5-min steps are server-side re-checks — nothing can be
  pushed into an offline phone.
- **Catch-up is lossy:** getActiveNotifications returns only still-active
  notifications; dismissed/grouped ones are gone forever. Best-effort
  sweep, never a replay log.
- **Keep-alive:** WorkManager queue (survives Doze/offline), requestRebind()
  on listener disconnect, no permanent foreground service by default. OEM
  onboarding checklist (battery Unrestricted, Autostart, lock in Recents) —
  Vivo/Xiaomi/Oppo/Realme kill background apps aggressively; the owner's
  phone is a Vivo, so it is tested on the real device.
- **Privacy:** package allowlist, positive matching, only job fields leave
  the phone, "Why was this imported?" screen, Play disclosure, India DPDP
  Rules (specific, purpose-limited consent; data minimisation).
- **Validation before launch:** real WhatsApp/Internshala payloads on real
  devices; matrix Android 11–16 + OEMs, screen on/off, overnight idle, Doze,
  Battery Saver, permission revoked/re-granted, reboot, no-network,
  sideloaded vs Play-installed. Go/no-go metric is end-to-end delivery rate,
  not "did the listener stay alive?"

## 8. Data, API, parser (from committed Stage 2 design)

- **5 tables:** items, raw_pastes (verbatim, one per item), item_field_evidence
  (source parser/user, uncertain flag, candidate excerpts), prep_notes,
  reminders.
- **6 endpoints:** POST /api/items, GET /api/items, GET /api/items/:id,
  PATCH /api/items/:id, DELETE /api/items/:id, GET /api/reminders.
- **Stage 3 addition — AI ingest endpoint (CONFIGURED 30 Nov):**
  POST /api/ai-ingest — the endpoint the agentic AI's scheduled job pushes
  to every 2–3 hours, and the endpoint written into the generated prompt.
  - URL: `POST {server}/api/ai-ingest` — {server} is the ICC backend base
    URL for that install (local `http://localhost:3000`, demo
    `https://<service>.onrender.com`). The generated prompt fills in the
    real URL; the user never types it.
  - Auth: `Authorization: Bearer <ingest-token>` — one token per install,
    generated in-app on first run (crypto-random 32 bytes, hex), stored
    server-side, embedded in the generated prompt. Rotated from Settings;
    rotating invalidates the old token, and the user re-generates the
    prompt to give the AI the new one. Missing/invalid token → 401, body
    ignored.
  - Body: the strict pipe-format text, `Content-Type: text/plain` — the
    exact format the prompt specifies (NEW / CHANGED / CONFIRMED sections,
    `Company | Role | Date | Time | Link` lines). No JSON wrapper: what the
    AI sends is exactly what the prompt tells it to send. Max 64 KiB.
  - Response: `200 {received, added, updated, needsCheck}` — counts of
    what happened. `400` malformed body, `401` bad token, `413` too large.
  - Receive pipeline (in order): (1) validate token; (2) parse the body
    with the same never-invent parser rules — a fact needs a real date +
    time + explicit time zone, competing values stay uncertain; (3) dedupe
    / merge against existing items (same company + role with overlapping
    time, or a shared reference = one entry, never two); (4) add new leads,
    update changed ones, mark confirmations; (5) anything uncertain goes
    to the "check this" queue, never silently into the timeline; (6) reply
    with the counts so the AI's next run knows what landed.
  - Idempotent: every push carries a run id and each lead a stable key, so
    a retried or overlapping push never creates a duplicate entry.
- **Parser — never invent:** a fact needs a real calendar date + time +
  explicit time zone; competing dates/links stay blank with candidates shown;
  original paste preserved verbatim. A missing value stays missing.
- **Reminders — RESOLVED (Codex round 1):** the committed Stage 2 behavior
  is the baseline: ONE in-app reminder per eligible future deadline, fixed
  24h lead, visible while the app is open. The 1h reminder the loop shaped
  is NOT in the build; adding it needs a schema + UI + API amendment first
  (reminders table, event/deadline eligibility, quiet hours, acknowledgement,
  reschedule/cancellation semantics), and background Android delivery needs
  its own permission and scheduling decisions. Do not build 1h in Stage 3.
- **Render demo runs on fictional data only** — the owner's live records stay
  in the local instance.

## 9. Accessibility

- Web: keyboard-first — the whole app testable by keyboard before
  submission (visible focus, usable labels, logical tab order, WCAG 2.2).
- Android: 48×48 dp minimum touch targets, 4.5:1 text contrast (3:1 large
  text / non-text), content descriptions on icon-only buttons, test at 200%
  font scaling (cramped fixed-height layouts break).
- Low-cost mockups commonly fail contrast (light grey on white) — the
  design system, not a designer's eye, enforces this.

## 10. Deployment (₹0 path)

- **Hackathon:** frontend on Vercel Hobby or Cloudflare Pages (free) +
  backend on Render Free + **Turso** database (SQLite-compatible, free,
  no data loss — plain SQLite on Render Free is wiped on every restart) +
  companion as signed APK via GitHub Releases. Play Store is impossible
  before submission (12 testers / 14 days). Render sleeps after 15 min idle
  — the companion retries on cold start (90s timeout), and the API is warmed
  manually before judging.
- **If a card is acceptable:** Fly.io or Railway backend instead (no sleep,
  no cold start in front of judges). Railway's persistent volume also keeps
  plain SQLite alive with near-zero code change.
- **After the hackathon:** Render Starter $7/mo + $25 Play account + 12
  testers from college friends for the closed test.
- New Play submissions must target Android 16 / API 36 (since 31 Aug 2026).
  minSdk API 26. **Node pinned: 24.x LTS** (.nvmrc + package.json engines +
  CI pin + lockfile; Render defaults to 24.22.1). Android SDK / Gradle / JDK
  and signing are pinned once the APK architecture is chosen (§14).

## 11. Build sequence

| When | Work |
|---|---|
| **Tue 1 Dec** | Fork decision (Variant A vs B). Design plan locked. |
| **Wed 2 Dec** | Wireframes: 2–3 hours, paper or Figma free — 5 web frames + companion settings + token sheet. 2–3 v0 free drafts to lock spacing/hierarchy. |
| **2–12 Dec** | Build (10 days). Screens in order: Paste Inbox → Timeline → Item detail → Missing facts → Settings (web + companion). Parser + API first, UI on top. |
| **Sun 13 Dec** | **VIBE FORGE BUILD DEADLINE.** Submit working build + recorded demo (email invite in, WhatsApp paste in, duplicate merged, missing link flagged). |
| **13–16 Dec** | Test stage: real (redacted) invites through the parser, fixture corpus, parser accuracy number for the README. |
| **17–19 Dec** | Review: code review, security check (no secrets, no invented data), docs current. Optional: one short design-review pass on the working prototype (the critique idea — only if someone cheap/free is available). |
| **20–22 Dec** | Deploy: final deploy, live smoke test. **Feature freeze 22 Dec.** |
| **23–26 Dec** | Operate: track the owner's live interviews in the app for 4 days; log every capture/parse/reminder issue; fix. |
| **27–29 Dec** | Submit: evidence pack assembled, submission checklist, demo recorded, GFG form sent before 29 Dec (owner confirms before sending). |

## 12. Pre-agreed cuts (if a week slips)

Cut in this order: LLM Layer 2 parser → browser notifications (in-app only)
→ company thread view → Gmail auto-ingest (paste-only fallback) → contact
person / prep checklist. Non-negotiables: timeline, paste capture, dedupe,
Today view, evidence log. Never cut: the never-invent rule, the evidence
log, the GPT-only record rule.

## 13. Open decisions

1. **Fork** — Variant A (fold Kimi in, needs a rule waiver) vs Variant B
   (build fresh in Codex, Kimi as reference). Still his call.
2. **Reminders** — RESOLVED: 24h baseline (Stage 2). The 1h addition is a
   post-baseline change, not a build decision.
3. **Node version** — RESOLVED: Node 24.x LTS, pinned everywhere.
4. **Research-angle docs fold-in** — ON HOLD until he says so.
5. **Android architecture** — DECIDED in §14 (WebView shell + native
   listener + native settings), owner can overrule.

## 14. Round 1 loophole resolutions (Codex review, 30 Nov — docs/loopholes-round1.md)

31 loopholes (8 critical, 19 major, 4 minor). Verdict was "not buildable
as-is". Every item below is the fix, decided here. Numbers refer to the
round-1 report. This section is authoritative over earlier sections where
they disagree; the draft plan's parking-lot entry for notification reading
is superseded (notification reading is in the plan, §7).

### The gate — prove the push before building around it (C1)

The scheduled AI push is UNPROVEN until demonstrated. Stage 3 does not
start on ingest until this gate passes: pick ONE provider, account tier
and task type (first choice: ChatGPT Tasks on the owner's Plus plan, active
to 29 Dec 2026; fallback: Gemini Scheduled Actions). On a test endpoint,
demonstrate setup + two unattended runs with Gmail/Calendar access, valid
Bearer auth, the exact wire body, and a retry after a forced failure. If
the gate fails, AI ingest is cut and manual paste ships. The 2–3h cadence
means 8–12 runs/day — the gate measures that the provider actually sustains
it for 48 hours before the build depends on it.

### Two deployments, not one (C2, M23, M24)

- **Public demo** (Render Free + Turso, fictional data only): what judges
  see. Public writes are isolated per demo session with a reset; private
  uploads never go through it.
- **Private deployment** (same codebase, separate Render service + separate
  Turso database, public HTTPS ingress): the owner's live data + the AI
  ingest endpoint. Cloud runners and phones cannot reach loopback, so the
  private service is the only reachable destination for the AI push.
- First-run base URL discovery: the Android app's Settings holds the server
  URL (default: the private deployment URL); the generated prompt fills it
  in from Settings. If AI intake is unavailable, the app shows "AI intake
  not connected" and paste keeps working. Single service (not split
  origins) for v1: Express serves the API and the web build, relative API
  URLs, no CORS. Turso driver/auth/schema compatibility is proven by the
  Stage 3 smoke test (constraints, transactions, migrations, restart
  recovery) before the demo depends on it.
- Cold start is NOT a delivery contract: the 90s timeout + retry + manual
  warm-up before judging stand, but the build tests a real cold boot, an
  over-limit path and an outage path, including the AI runner's own HTTP
  deadline and retry behaviour. Transient server failure is distinguished
  from invalid token / invalid payload in the response (§14 HTTP).

### Identity model — single owner, not multi-tenant (C3)

v1 is a SINGLE-OWNER authenticated deployment. No accounts, no signup.
- Enrollment: first run generates the install identity (per-install ingest
  token + per-install notification-upload token — separate credentials for
  the AI-ingest and notification-device paths).
- Authenticated reads and writes: every route (list, detail, edit, delete,
  ingest) requires the install token; there is no anonymous access on the
  private deployment. Tenant scope is the single owner; queries are
  constrained to that owner's dataset by construction.
- Device pairing: the Android app pairs by holding the install token
  (generated on first run, shown once). Reinstall = regenerate token.
  Revocation = rotate the token from Settings (old token dies at once).
- The public demo is isolated in credentials AND storage from the private
  deployment. Demo tokens never work on private routes.

### Wire schema v1 — the versioned ingest contract (C4, M16)

The pipe format is now a versioned schema, generated from this contract —
the prompt and the parser share it. Full text in
`docs/research/companion-prompt.md` (v3).

```
RUN: <uuid>                      — one per push; retries reuse the same RUN id
VERSION: 1
NEW:
KEY: <stable key, server-assigned on first sight, echoed back after>
TYPE: interview | assessment | screening
Company | Role | YYYY-MM-DD | HH:MM | +05:30 | Link | Source
CHANGED:
KEY: <stable key>
FIELD: <field> | <old value> → <new value>
CONFIRMED:
KEY: <stable key> | OK
```

- Sections: NEW 0..n, CHANGED 0..n, CONFIRMED 0..n, in that order. A
  section with zero rows is omitted; an empty push sends `RUN` + `VERSION`
  + `NOCHANGES` (zero-result is explicit, never confused with "source
  inaccessible" — an inaccessible source is reported as
  `SOURCE-ERROR: <which> | <reason>`).
- Columns: pipe-delimited, `\|` escapes a literal pipe, no newlines inside
  a row, UTF-8, one lead per line. Date is a real calendar date
  (YYYY-MM-DD); time is HH:MM with an explicit numeric offset (+05:30);
  a missing time or zone is the literal MISSING, never a guess.
- MISSING means "unknown"; CLEAR means "remove this value" (written as
  `FIELD: link | CLEAR`). They are different and never interchangeable.
- Status tokens (exact): NEW, RESCHEDULED, CANCELLED, DONE, SELECTED,
  REJECTED, WAITING. No other tokens are accepted.
- Type and event/deadline distinction are explicit columns (TYPE + a
  KIND column: EVENT or DEADLINE). Every row carries its source
  (gmail | calendar | conversation) and an uncertainty flag
  (UNCERTAIN: <field> when the AI is unsure).
- HTTP outcomes (auth/media/size ordering): 401 bad token → 415 wrong
  media type → 413 over 64 KiB → 400 malformed row (with the row number) →
  200 with per-row results (`{run, accepted: [{key, action}], rejected:
  [{row, reason}], needsCheck: [keys]}`), never counts alone — the AI
  advances its cursor only from per-row results. 429 with Retry-After when
  rate-limited (max 1 push per 30 min per token). 5xx → the AI retries with
  backoff, same RUN id; dead-letter after 3 failed runs goes to the owner's
  review, not a silent drop. Timeout: server answers within 10s or the
  push is treated as unacknowledged and retried.

### Stage 3 storage extensions (C5)

Additive tables only — no changes to the five Stage 2 tables:
- `observations` — one row per received fact: source (gmail | calendar |
  conversation | notification | paste), source-scoped id, run id,
  received_at, raw payload text, payload fingerprint (SHA-256).
- `review_queue` — held imports: observation id, reason, status
  (pending | confirmed | merged | dismissed), age, resolver.
- `item_sources` — item id + observation id + role (created | updated |
  confirmed). A paste is NOT invented for AI imports: `raw_pastes` stays
  paste-only; AI imports keep their wire payload in `observations`.
- Migration is additive; export and deletion cover the new tables too.

### Match rules, retries, identity (C6, M10, M11, M13)

- Identity: source-scoped ids (`source + source_item_id`) for observations;
  canonical item ids are server-assigned and echoed by the AI for CHANGED /
  CONFIRMED. A push that references an unknown KEY is rejected per-row.
- Matching (conservative, in order): (1) same canonical KEY; (2) same
  meeting link; (3) same company + role + same calendar day + same type.
  NEVER merge on company + role + time proximity alone. A reschedule with
  no overlapping time matches only by KEY or link. A recurrence instance is
  its own item, linked to the series by key prefix.
- Same KEY + different body = conflict → "check this", never an overwrite.
  Concurrent pushes are serialized per item; a batch applies per-row
  (partial acceptance with per-row results); a lost acknowledgement is
  safe because the AI re-sends with the same RUN id and the server dedupes
  by run id + payload fingerprint.
- First-run window: the AI's first job covers the last 7 days; after that
  a durable cursor (last acknowledged run) with 24h overlap. A checkpoint
  advances only after acknowledged writes. Job timezone is Asia/Kolkata.
  Enable / pause / disable + last success + auth failure are visible in
  Settings. Expired connector consent, paused jobs, app origin changes and
  job duplication after rotation are tested at the gate.
- Statuses: Stage 2's six statuses stand; CANCELLED, WAITING and SELECTED
  are added as terminal/superseded states with transitions defined in the
  Stage 3 amendment (cancelled is scoped per instance, keeps notes and
  evidence as a tombstone, and a stale source cannot resurrect it; manual
  edits always win over automated updates; missing input never clears a
  confirmed value).
- Link/time: a link alone never confirms a time. A link is attached only
  to a uniquely matched item; the time is updated only with separate
  explicit evidence. A reused meeting room or tentative event proves no
  start time. Polling latency is 2–3h by schedule; event-driven sources
  (notification capture) are near-instant.

### Relative time — the guardrail stands (M12)

Stage 2's no-inference rule stands for pasted text: "Friday 3 PM" stays
unresolved with a null candidate value. Relative resolution is permitted
ONLY for machine-captured observations (notification arrival, scheduled AI
run) where the source supplies a trustworthy reference instant + explicit
source zone — and then only with strict date/time rules and delayed /
replayed-message fixtures. Ambiguous abbreviations, bare clock times and
unclear event/deadline intent stay unresolved everywhere.

### "Check this" lifecycle (M14)

Owner: the account owner (the user). The queue shows evidence, age and the
source for each item, with confirm / edit / merge / dismiss actions.
Partial updates apply per field. Items expire to an archive after 30 days
unreviewed (never auto-added to the timeline). Backlog cap: 50 items; over
the cap, new uncertain imports are rejected with a per-row reason until the
queue is cleared. Uncertain times never produce reminders. If nobody
reviews an import before the possible interview, it stays visible in the
queue with its age — it is never silently promoted or silently dropped.

### Android architecture — DECIDED (C7)

- **The APK ships a WebView shell around the React web app + a native
  NotificationListenerService + a native settings screen (Material 3).**
  One UI codebase (React, already built/being built), native capture where
  only native code can do the job. The web build is the same React app:
  judges' demo surface (fictional data) and desktop use. The APK is the
  phone experience + notification capture. Shared API and data ownership:
  the Express backend owns all data; the WebView and the native service
  both talk to it over HTTPS with the install token. Offline: the WebView
  caches the app shell; API writes queue in WorkManager and flush on
  reconnect; notification observations queue the same way.
- **APK milestone (install-to-timeline):** APK installed → timeline visible
  → a test notification is captured → the lead appears on the timeline.
  **Defined cut:** if the APK cannot be built, the web demo + paste ships
  and Android capture moves to the parking lot — the hackathon submission
  does not depend on it.
- **Today view:** the Timeline's top section is "Today" — Asia/Kolkata day
  grouping (today first, then upcoming in date order, then undated). It is
  part of the screen contract, not a stretch item.

### Token safety (C8)

- The prompt carries the MINIMUM data: company, role, date, time, status,
  stable keys. NO meeting URLs, NO notes, NO personal details in the
  outbound lead list. (The AI sends links back in its push — inbound only.)
- Destination pinning: the prompt pins the exact endpoint URL; the job
  must POST only there. Ingest-only scoped credential: the token can only
  write via /api/ai-ingest — it cannot read, edit or delete anything.
- Server-side: only the token hash is stored. Logs are redacted (no token,
  no full payloads). Rate limit: 1 push / 30 min / token. Every ingest
  write is listed in an import log with undo per push.
- Pause / revoke: Settings → pause intake, rotate token. Rotation
  invalidates the old job's token at once; the user re-generates the prompt
  and gives the AI the new one; a post-rotation test send is required
  before the job is trusted again. A leaked credential's writes can be
  reviewed and undone from the import log. **If the chosen provider cannot
  enforce destination pinning + scoped credentials, unattended ingest is
  deferred and paste ships.**

### Intake ownership (M9)

- Gmail / Calendar as DIRECT ICC inputs: NOT in v1 scope. Stage 2 excludes
  automatic account sync and the plan now agrees — direct Gmail/Calendar
  sync is deferred. The AI is the only Gmail/Calendar reader in v1 (via
  the user's own accounts, inside the agentic AI). Paste stays a door: the
  four doors are Gmail-via-AI, Calendar-via-AI, the AI conversation, and
  WhatsApp-via-notification-or-paste. Email coverage varies by channel and
  settings — the demo script says plainly whether each shown lead came by
  paste or by AI sync. Internshala is covered two ways: its emails (via
  the AI) and its notifications (via the app) — that is intentional, not a
  contradiction.
- The probe (M17): there is no push transport, no read-receipt protocol
  and no durable scheduler on Render Free, so the probe CANNOT diagnose
  "companion dead" vs "phone offline" the way §7 claimed. Corrected: the
  dashboard shows last acknowledged heartbeat age + last known listener
  state, with UNKNOWN when stale. The probe is a plain check-in message
  the user may notice — a tap proves only an interaction at that time, and
  silence proves nothing specific. The ladder's 10/5-minute steps are
  server-side re-checks that only run while the private service is awake;
  on Render Free they are best-effort. If a real scheduler is needed, it
  is a separate service — not in v1.
- Offline windows (M18): a killed or powered-off process cannot record an
  exact offline window. Corrected: the server records last acknowledgement
  and next observation as BOUNDS, never a claimed exact window. Connectivity
  is recorded only when observed. One threshold/state table covers normal /
  saver / quiet-hours modes. Short-outage observations are never dropped.
- Device capture (M19): the first real-device test (Vivo + APK) verifies
  Notification Access first, then payload completeness, then listener
  recovery after screen-off, reboot and process death. No 100-char cap
  exists, but that does NOT prove WhatsApp/Internshala send full text —
  payload completeness is measured on real devices before launch. The test
  matrix starts at Android 11 (minSdk 26 is the floor, not the test
  target); low-RAM listener limits on Android 10 and earlier are noted.
- Recovery / durability (M20): local atomic enqueue before any send;
  persistent IDs across duplicate callbacks and sweeps; high-water marks;
  queue size/age limits; retry classification; deletion on revocation. The
  mobile-data preference is enforced in WorkManager constraints (metered
  Wi-Fi, probe and heartbeat exceptions defined). Last-24h battery use is
  NOT claimed as available to a normal app — the settings screen links to
  system battery settings instead.
- Privacy (M21): allowlisted data schema (company, role, date, time, link,
  short excerpt — never raw bodies, never personal chats, never OTP). Links
  containing secrets are stripped before upload. Borderline matches are
  reviewed on-device only. Retention and removal cover queued, server, log
  and backed-up data. False positives are tested before upload is enabled.
  Disclosure matches the actual third-party transfers (host, database, AI
  provider). DPDP is phased — the release checklist covers notice,
  withdrawal, deletion, grievance and incident handling per release.
- Play vs sideload (M22): hackathon = signed APK via GitHub Releases
  (signing key custody documented, repeatable updates, Restricted Settings
  fallbacks if access cannot be granted). Play is a post-hackathon path
  scoped to the actual account type and production-access requirements
  (12 testers / 14 days). API 36 target confirmed for the 2026 deadline.
- Measurability (M26): counts like "2–4 updates" and "negligible battery"
  are claims, not measurements. The plan now defines denominators:
  eligible invites → listener-captured → parser-accepted → ingest-
  acknowledged, each measured separately on the Vivo test device, plus
  latency, accepted loss, queue backlog and a battery test. The future
  whole-phone AI stays exploratory. Manual fallback exists for every
  source.
- Release sequence (M27): the first deadline (Vibe Forge, Sun 13 Dec)
  cannot come before parser tests, security review and final smoke. Gates
  added: isolated baseline tests + smoke BEFORE the first deliverable;
  final freeze (22 Dec) admits only crash/blocker fixes; the 4-day live
  trial (23–26 Dec) is the operate window, not a week.
- Design tools (m28): v0/Figma quotas do not gate implementation.
  Conformance target is WCAG 2.2 + Android accessibility (focus, errors,
  screen-reader flow, date editing, scaling, contrast) with acceptance
  cases per screen, including onboarding and automation states. Android
  and web settings ownership is consolidated: one settings model, two
  surfaces.
- Evidence (m31): model comparisons and reported verifications are
  supporting leads, not proof. Owner decisions link to the dated
  authoritative spec; sanitized test evidence attaches to each claimed
  result.

### Round 2 amendments (30 Nov — docs/loopholes-round2.md)

Round 2 verified 9 of the 31 resolved, 21 partially, 1 still open (the
fork — owner's call), and raised 12 follow-ups (4 critical). This
amendment fixes them. It also corrects two errors in §14 itself.

#### Wire grammar v1.1 — one grammar, golden fixtures (C1–C4 follow-ups)

§14's first wire sketch was ambiguous; the v3 rewrite filled the gaps
provisionally. This is the authoritative grammar; the v3 prompt block
must match it exactly, and the parser + prompt are tested against the
same golden fixtures before the provider gate can pass.

- Row layout: 6 positional columns, then labeled metadata, one lead per
  line: `Company | Role | YYYY-MM-DD | HH:MM | +05:30 | Link | TYPE: x |
  KIND: y | STATUS: z | SOURCE: s | UNCERTAIN: f`. TYPE is interview |
  assessment | screening. KIND is EVENT | DEADLINE. STATUS is one of NEW,
  RESCHEDULED, CANCELLED, DONE, SELECTED, REJECTED, WAITING. SOURCE is
  gmail | calendar | conversation. UNCERTAIN names one field, or MISSING.
- Escaping: a literal pipe is `\|`, a literal backslash is `\\`. The
  arrow `→` in FIELD values is literal, never escaped. Reserved markers
  (RUN:, VERSION:, NEW:, CHANGED:, CONFIRMED:, NOCHANGES:, SOURCE-ERROR:)
  are valid only at line start. No newlines inside a row. UTF-8.
- First-sight NEW rows send `KEY: NEW`. The server assigns the stable
  key and returns it in the per-row result; the AI stores the returned
  key and uses it for every later CHANGED / CONFIRMED on that lead. A
  CHANGED / CONFIRMED row with an unknown KEY is rejected per-row with
  reason "unknown key — send as NEW".
- Multi-field changes: one FIELD line per changed field, same KEY
  repeated. A changed event time / deadline carries a real date + clock
  time + explicit numeric offset in the value
  (e.g. `FIELD: time | 2026-12-02T15:00+05:30`).
- Uncertainty: a row carrying `UNCERTAIN: <field>` goes to the review
  queue, never the timeline, whatever else it carries.
- SOURCE-ERROR lines can appear in the same push as accepted rows (one
  source down, another fine). Per-source cursors: each source has its
  own last-acknowledged run; there is no single global cursor. An
  accepted row is identified in the response by its KEY (or the assigned
  key for first-sight NEW); a failed observation is retried by the AI on
  the next run with the same source cursor — it is never skipped by a
  global checkpoint.
- **Conflict rule — CORRECTED (§14 was wrong):** "same KEY + different
  body = conflict" is false for a normal reschedule: a same-key change
  in a NEW run from the SAME source is an ordinary update and is applied.
  A conflict is only: same KEY + different body WITHIN the same RUN, or
  from the same source-observation identity. A same-key change from a
  DIFFERENT source with a different body is a cross-source conflict and
  goes to review. Shared meeting-room links and same-day company/role/
  type matches nominate candidates for review unless uniqueness is
  established (KEY or link match) — they never auto-merge.
- Replay: the server persists a RUN receipt (run id + per-row outcomes).
  A retried RUN returns the stored outcomes without re-applying anything.
  Replays of the same RUN id BYPASS the 30-minute rate limit; only new
  RUNs count toward it. The 10-second server budget starts AFTER the
  service wakes; the AI client's HTTP timeout is 90 seconds. A cold-start
  overrun is retried with the same RUN id (replay-safe). Dead-letter
  after 3 failed runs goes to the owner's review (import log), never a
  silent drop.
- Golden fixtures (the parser and the prompt are both tested against
  these three, verbatim):
  1. New lead: `RUN: 9f2c… / VERSION: 1 / NEW: / KEY: NEW / Dionce.ai |
     AI Engineer | 2026-12-01 | 15:00 | +05:30 | https://teams.microsoft.com/meet/424536339073925 |
     TYPE: interview | KIND: EVENT | STATUS: NEW | SOURCE: gmail |
     UNCERTAIN: MISSING`
  2. Reschedule: `RUN: 71ab… / VERSION: 1 / CHANGED: / KEY: icc-0042 /
     FIELD: time | 2026-12-01T15:00+05:30 → 2026-12-03T11:00+05:30 |
     SOURCE: gmail | UNCERTAIN: MISSING`
  3. Mixed run: `RUN: c410… / VERSION: 1 / SOURCE-ERROR: calendar |
     consent expired / NEW: / (one new lead) / NOCHANGES` is NOT used
     here — NOCHANGES appears only when the whole push has zero rows.

#### Enrollment — deployment-controlled one-time setup (C1 follow-up)

A client-generated secret alone cannot establish ownership. Bootstrap:
the private deployment generates a one-time setup code at deploy time,
shown once in the Render dashboard / logs. The owner enters it in the
app on first run; the app receives its install tokens. Pairing a new
device, rotating a token or replacing a device requires the setup code
or the current owner-admin credential. Three credentials, separated by
route: owner-admin (all routes), Android capture (notification upload
only), AI ingest (POST /api/ai-ingest only). The WebView session holds
its token in Android Keystore; the native bridge injects it into API
calls only — the token is never exposed to web content.

#### WebView contract (C4 follow-up)

- Assets: the React build is BUNDLED in the APK and served from a local
  origin. Allowed origins: the private backend URL only. Any other
  navigation or link opens in the system browser.
- Bridge capabilities (enumerated, nothing else): token injection for
  API calls, notification events, share intent. No other native access
  from web content. The device credential is never exposed to arbitrary
  web content.
- Offline: the app shell is cached; reads are served from the local
  cache of the last timeline; writes queue in WorkManager in order, with
  the §14 conflict rules. After an origin change, the queue is HELD for
  owner review — never auto-flushed to a new origin.

#### Storage, undo, review queue (C7 follow-up)

- `observations` stores raw WIRE text (the AI payload), never raw
  notification bodies. Android-only evidence is stored as extracted
  fields + a local reference, not the raw notification.
- The review queue gains an `archived` state (30-day expiry lands here).
  The import log / undo has a durable schema: import id, run id, rows
  applied with prior values. Undo restores prior values per row and
  SKIPS any row the owner edited after the import (later owner edits
  always win).
- Retention: private data is kept until the owner deletes it; demo data
  resets per session. Deletion covers queued, server, log and backed-up
  data. Backups inherit the same retention as the data they hold.

#### Gates on the schedule (C9 follow-up)

- **30 Nov–2 Dec: AI gate runs (48h). Decision 2 Dec: ingest in, or cut.**
  The gate must finish before Stage 3 depends on ingest.
- **By 12 Dec: APK smoke** (install-to-timeline milestone).
- **Before 13 Dec: baseline tests + deployment smoke** (not after the
  first submission). Security review 17–19 Dec. Final deployment smoke
  20–22 Dec.
- Deliverables: Vibe Forge (Sun 13 Dec) = web demo + recorded demo (APK
  smoke optional, cut if it slips). GFG (29 Dec) = web demo + APK +
  evidence pack. Private device operation during the 4-day trial
  (23–26 Dec) is required for the notification path; the web demo alone
  does not count as the trial.

#### Devices, deployments, measurability (C10, C6, C5 follow-ups)

- Device validation minimum: Notification Access granted + at least one
  test notification captured end-to-end on the Vivo + listener survives
  a reboot. Supported packages: WhatsApp + Internshala (package IDs
  verified at build). OS: Android 11+ tested; minSdk 26 is the floor.
  If first-run notification access fails, the app shows the guided fix
  and paste remains the fallback.
- Deployment identities (named at deploy time): private service
  `icc-private` + database `icc-private-db`; demo `icc-demo` +
  `icc-demo-db`. Separate config and retention per deployment. Region is
  chosen at deploy and recorded in the deploy doc; data-locality review
  is a post-hackathon item, not a v1 blocker. Turso free-tier limits
  apply to both; private ingest volume is tiny (8–12 pushes/day).
- Today view (minor): Overdue dated items (date passed, not done) sit in
  an "Overdue" section above Today. Completed items stay on their date,
  greyed, in a collapsed "Done" group. An item with both event and
  deadline shows under the event date with the deadline as a sub-line.
  Time basis is Asia/Kolkata throughout.
- Cutoff verification (minor): GFG submission cutoff is 29 Dec 2026
  (challenge); the owner's ChatGPT Plus is active to 29 Dec 2026
  (verified from the billing page, 30 Nov). The provider gate is
  scheduled inside that window.
- **Stale-copy note:** the notification design doc and the v3 behavioural
  rules still carry the old probe / exact-offline-window / Play-first /
  1h-reminder wording in places. A correction header is added to the
  notification doc; §14 governs where they disagree. The v3 rules that
  demand immediate posting from a link and "work out the real date from
  today" are superseded by §14 (link never confirms a time; relative
  dates stay unresolved for pasted text).
