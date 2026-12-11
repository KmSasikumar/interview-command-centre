# ICC — App Plan — 30 Nov 2026

Owner order (30 Nov ~16:11 IST): **plan first, no building until the plan
is agreed.** This is the plan. It supersedes the hackathon design plan
(docs/design-plan-30nov.md) wherever they disagree.

Standing directions (all owner, 30 Nov — corrected 16:14 IST):
- FORGET the Kimi build entirely — never mention it again, to him or to Codex. The app is built fresh in Codex.
- FORGET the Vibe Forge hackathon (13 Dec). The GFG 1-month challenge
  STANDS: 29 Nov–29 Dec 2026, last date to submit Tue 29 Dec 2026.
- ALL APP, NO WEBSITE. Nothing the user opens is a website.

## 1. What exists — the repo design (the starting point)

- **Stage 1 Understand** (`docs/stage-1-understand.md`, done 29 Nov in
  Codex): problem, users, user stories, scope in/out, risks, success
  criteria. Never-invent rule: a missing value stays missing.
- **Stage 2 Design** (`docs/stage-2-design.md`, committed 30 Nov,
  b0a16ae): data model (5 tables), API contract (6 endpoints),
  reminders (24h baseline), screens, tech decisions. This is the design
  the app is built from. The 1–6 Dec design phase refines it into the
  full layout, structure and flow (screens as images).
- **Repo rules** (`AGENTS.md`): read before touching, pin behaviour
  with tests, smallest fix, never run tests against the real data file,
  never invent a fact, tracking only, no secrets, keep the evidence
  pack current, commits `stage-N: what changed`.

## 2. What we are building — one Android app

ICC is one Android app. The user never opens a website.

- **Screens (all native, Material Design 3):** Paste Inbox, Timeline
  (home, date order, Today on top, Overdue above it, Done collapsed),
  Item detail + prep notes, Needs a date (missing facts), Settings
  (incl. battery: last-24h use, saver toggle, upload-on-mobile-data,
  quiet hours, permissions, "Why was this imported?" log, delete my
  data), Onboarding (first run: allow restricted settings, grant
  Notification Access, disclosure of what is read and what leaves).
- **Native, not a WebView shell.** The WebView option would keep the
  website alive inside the app, hidden — that breaks his rule, so it is
  rejected. The 5 screens are rebuilt natively in Kotlin + Jetpack
  Compose. That is more work than the shell; it is the honest price of
  "no website".
- **Backend stays a server, not a website.** The backend is built
  fresh in Codex and runs hosted (see §3) so the app and the AI endpoint
  can reach it. The user never opens it in a browser. If he ever wants
  fully on-device with no server, he will say so.

## 3. Architecture

- **App (new, `android/`):** Kotlin + Jetpack Compose, Material 3.
  Talks to the backend API over HTTPS. Holds the install token in
  Android Keystore. Owns: all 5 screens + onboarding + settings,
  notification reading (NotificationListenerService + WorkManager queue),
  heartbeat + offline detection (from the notification design doc).
- **Backend (built fresh in Codex):** Node + Express + TypeScript API +
  parser + SQLite, per the Stage 2 design (5 tables, 6 endpoints).
  Hosting: Railway with a persistent volume (0.5 GB free) — it keeps
  plain SQLite alive. Fallback: Render Free (SQLite file is wiped on
  every restart — bad; only if Railway fails).
- **AI connection (his model, unchanged):** user taps "prompt" in the
  app → app generates the prompt → given once to an agentic AI →
  scheduled job every 2–3 hours pushes to POST /api/ai-ingest → app
  receives, extracts, adds. Wire schema v1.1 (design-plan §14) stands.
  The provider gate (48h unattended test) runs BEFORE the endpoint is
  depended on; if it fails, paste ships and AI ingest is cut.

## 4. No exceptions — the backend is built fresh

There are no touch-points and no exceptions: the backend is built fresh
in Codex per the Stage 2 design, so auth (install token) and the ingest
route (POST /api/ai-ingest) are part of the fresh build from the start,
not additions to anything existing. The test suite is built with it and
must pass before any commit.

## 5. Build order (owner's schedule, set 30 Nov — replaces my earlier dates)

1. **Design — 1–6 Dec** (finish by 7 Dec): the whole layout, structure
   and flow — screens as images, accurate (real screens, real fields,
   real endpoints from the repo design, no invented screens). Gate: he
   agrees the design.
2. **Build — 7–17 Dec** (18 Dec is buffer if build slips a day): the
   whole app made, in this order — (a) backend live first (Railway +
   volume, restart test passes), (b) app shell + Timeline, (c)
   remaining screens, (d) notification reading, (e) AI ingest (provider
   gate runs 30 Nov–2 Dec during design; decision 2 Dec). Gate: APK
   installs, every screen works against the live backend; the
   backend test suite passes.
3. **Testing — 17–22 Dec**: test suite (unit + flow), real invites run
   through the parser, fixes. Gate: suite green, real invites land
   correctly.
4. **Review — 22–24 Dec**: code review pass, security check (no secrets,
   no invented data), docs. Gate: review clean.
5. **Deploy + testing — 24–28 Dec**: live backend, APK via GitHub
   Releases, live trial on his phone, fixes. Gate: install → timeline
   → capture → lead appears, on his phone.
6. **Submit — 28 Dec if possible** (deadline 29 Dec): evidence pack
   assembled, submission checklist, repo + APK + AGENTS.md verified.

Record rule: the GFG record (repo evidence pack, stage docs, commit
history) stays GPT/Codex ONLY — that rule stands. The Android app, the
backend, the endpoint and the docs are all Codex-built. Owner order
30 Nov: record ALL of it — every chat and how the work is done with
Codex — in `docs/evidence/evidence-log.md` (repo rule 10) for the
submission. He is present day to day to assist and check progress;
progress is reported to him daily.

## 6. What is already decided (from today — do not re-decide)

- Connection model: generated prompt → agentic AI → scheduled push
  every 2–3 hours → POST /api/ai-ingest → receive, extract, add.
  Endpoint auth is a per-install token, generated in-app, embedded in
  the prompt. Minimum data in the prompt (no links, no notes).
- Wire schema v1.1 (design-plan §14 "Round 2 amendments"): RUN id,
  VERSION: 1, KEY: NEW for first-sight leads, 6 positional columns +
  labeled metadata, MISSING vs CLEAR, per-source cursors, RUN receipt +
  replay-safe, corrected conflict rule (same-key change in a new run
  from the same source is an ordinary update).
- Reminders: Stage 2 baseline, one in-app reminder per deadline, 24h lead.
- Parser: never invent. Missing stays missing.
- Privacy: package allowlist, positive matching on-device, only job
  fields leave the phone, "Why was this imported?" log, DPDP checklist.
- "Check this" queue: owner reviews, 30-day archive, 50-item cap,
  uncertain times never remind.

## 7. Open decisions (his, at build time — not now)

1. Hosting: Railway + volume vs Render Free.
2. Native Compose vs WebView shell (plan says native, per his rule —
   overrule only if he says the shell is fine).

## 8. Cuts (if anything slips)

Cut in this order: AI ingest → notification reading → prep notes →
settings/battery extras. Never cut: timeline, paste capture, dedupe,
Today view, never-invent rule. The app without AI ingest or
notifications is still the whole ICC (paste + timeline); the automation
is an addition, not the product.
