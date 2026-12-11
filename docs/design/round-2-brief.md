# ICC Design Round 2 — high-fidelity pass (1 Dec 2026)

Work in /home/hatch/workspace/interview-command-centre. Read FIRST, before writing anything:
AGENTS.md, docs/stage-2-design.md, docs/design/day-1-screen-inventory.md,
docs/design/day-2-layout-decisions.md, docs/design/day-3-redesign-notes.md,
docs/research/ui-inspiration-from-reels.md.

## Context

Round 1 (Day 3, commit c981e09) redrew the six 390x844 wireframes with the
21st.dev visual language, but they are still line-box wireframes — too plain.
The owner asked Codex to MAKE the design this time. This round is a
high-fidelity pass: the six screens must look like a FINISHED Android app,
not wireframes. Build ON the Day 2 decisions and the Day 3 redesign — do not
restart the layout, do not move or rename any element, do not change any
copy, field, state or sample data.

## The one design system (state it in the notes, apply identically on all six screens)

- Pick ONE coherent Material 3 color scheme and never deviate from it screen
  to screen. Suggested: deep indigo/violet primary (#4F46E5 family), primary
  tonal containers, neutral surface containers, one accent used sparingly.
  State the exact hex values for: primary, on-primary, primary container,
  on-primary-container, surface, surface container low/high, on-surface,
  on-surface-variant, outline, error, and the state colors below.
- Status pills in REAL state colors: overdue = red/error tonal
  (error container bg + on-error-container text), today/upcoming = primary
  tonal, done/offer/rejected = muted grey/green tonal, missing = neutral
  tonal. Never use the same pill color for different states.
- Real typography scale with clear hierarchy (state the sizes in the notes):
  display/title/body/label, e.g. screen title 22sp semibold, card title
  16sp semibold, body 14sp, labels/captions 12sp, buttons 14sp semibold.
  One font family throughout (system sans / Roboto).
- Filled tonal cards with soft elevation (surface container + subtle shadow
  or 1dp tonal edge) instead of bare outlines. Priority/hero card gets a
  stronger tonal fill + the left accent bar from Day 3.
- Tinted icon tiles (primary-container bg, on-primary-container icon) on
  Settings and Onboarding rows.
- Proper spacing rhythm: 16dp screen padding, 12dp between cards/groups,
  8dp inside cards. One full app bar with title on EVERY screen.
- At most ONE subtle effect in the whole set: the static border-beam glow
  already on the Timeline hero card. Do NOT add any other effect anywhere.
- No emoji anywhere in the screens. No gradient text, no glass cards.

## Per-screen work (keep all Day 2 decisions, Day 3 layout, Stage 2 facts)

1. Timeline (screens/timeline.svg) — apply the Day 2 grouping (Overdue, then
   Today, future date headings, Undated; empty groups omitted; Done/Offer/
   Rejected under a greyed collapsed Done group within their display date).
   Sample data at 19 May 2031 18:00 Asia/Kolkata: Violet Lantern Works is
   Overdue (hero card, elevated, left accent bar, border-beam glow only),
   Paper Comet Labs under "20 May 2031" with its "Reminder · Deadline in
   24 hours" strip, Indigo Teacup Studio under Undated with no countdown.
   Capsule filters, "Needs a date" pill, Settings gear in the app bar,
   "Paste invite" FAB. All labels exactly as in Day 2.
2. Paste Inbox (screens/paste-inbox.svg) — blank Raw invite field is the
   elevated priority card (filled tonal input surface); open channel menu as
   five divided flat rows (gmail, linkedin, indeed, internshala, whatsapp),
   nothing selected; Save as filled primary capsule above its helper
   "Saving opens Item detail + prep notes."
3. Item detail (screens/item-detail.svg) — company card with neutral
   "Missing" status pill top-right and parser/user source labels; link
   candidates as radio-style rows in paste order (alpha, beta); original
   paste and blank prep note on separate filled tonal surfaces; "Save prep
   note" filled button; "Delete item" red text action. Status selector
   shown closed; its seven options (Applied, Invite, Scheduled, Done,
   Offer, Rejected, Clear status) recorded in the SVG description.
4. Needs a date (screens/needs-a-date.svg) — both cases in stacked review
   cards; Event time highlighted as the focus target on each (primary tonal
   marker); Indigo's card has the priority edge; Friday 3 PM case keeps its
   verbatim excerpt "Friday 3 PM" and missing-fact flags in a flat tonal
   card. All "Missing …" flags exactly as in Day 2.
5. Settings (screens/settings.svg) — rows grouped into filled tonal cards
   with hairline dividers, tinted icon tiles, trailing switches/chevrons;
   Notification capture is the priority group; unobserved health values
   stay blank; "Unknown" for stale listener state; held AI actions
   ("Generate AI prompt" beside "Rotate ingest token" in "AI ingest ·
   Held design") share one row. All labels exactly as in Day 2.
6. Onboarding (screens/onboarding.svg) — disclosure elevated as the lead
   card, three-step progress rail ("Step 1 of 3 / Install the APK",
   "Step 2 of 3 / Allow restricted settings", "Step 3 of 3 / Grant
   Notification Access"), "Open App info" outlined vs "Open Notification
   Access" primary, "Finish setup" shown in the separate granted-access
   state and "Continue with manual paste" in the missing-access state (one
   primary CTA per state).

## Hard constraints

- Keep every Stage 2 fact, field, label and state EXACTLY as specified in
  docs/stage-2-design.md and the Day 1 inventory. Keep every Day 1/Day 2
  decision. Keep the same sample data (Violet Lantern Works, Paper Comet
  Labs, Indigo Teacup Studio, Friday 3 PM case). No new screens, no new
  copy, no invented data, no secrets, no emoji.
- The unsourced loading/empty/recovery copy listed in Day 2 stays open —
  do not invent it. AI ingest stays HOLD.
- All six SVGs at 390x844, well-formed XML, all required labels and sample
  data present. Verify each file parses after writing.
- Design only — no code, no build, no package.json, no tests (docs-only
  scaffold; there is no test suite).

## Deliverables (all in the repo)

- The six redrawn SVGs in docs/design/screens/.
- docs/design/redesign-round-2-notes.md: the palette (exact hex values),
  the type scale (exact sizes/weights), and per screen what changed vs
  Day 3 and which 21st.dev pattern inspired it.
- Update docs/evidence/evidence-log.md with a Round 2 row (date, stage,
  model, prompt summary, outcome) and docs/evidence/daily-log-dec-2026.md
  with a Round 2 subsection. Do NOT commit or push — the parent commits
  from the shell. Do NOT claim publication or a passing test suite.
