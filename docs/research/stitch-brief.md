# Stitch brief — Interview Command Centre (ICC)

Paste this into Google Stitch (App mode) as the project prompt. Stitch is the
pick: free, multi-screen + one design system, Figma/code export, and it takes
wireframe uploads — attach the six SVGs in `docs/design/screens/` as
reference so it redesigns the real screens instead of inventing new ones.

## The app (one paragraph for Stitch)

Interview Command Centre is a native Android app (Material 3, Kotlin +
Jetpack Compose) that tracks a job seeker's interviews and assessments in one
timeline. It never applies to jobs, never writes messages, never invents data:
every value comes from a pasted invite or the user, and a missing value stays
visibly missing. One user, one phone, light theme, single-column lists.

## Style

Material 3, light theme. Deep indigo/violet primary, tonal surface cards with
soft elevation, one accent used sparingly. Status colors: overdue red tonal,
today primary tonal, done muted grey. Rounded cards (16–20dp), pill chips for
filters and status, 16/12/8 spacing rhythm. Clean, calm, professional — not
playful. No lorem ipsum: use the real sample content below on every screen.

## The six screens (generate all six as one coherent app)

### 1. Timeline (home)
One list, grouped: Overdue → Today → future dates → Undated, with a collapsed
greyed Done group at the bottom. Each row: company, role, channel, type,
status, event time and deadline (both visible when present), countdown, and
missing-fact flags like "Missing link". Filter chips for channel, status, type.
Top app bar with title, Settings gear, a "Needs a date" pill, and a "Paste
invite" floating action button. Sample rows: Violet Lantern Works (Overdue —
hero card, elevated, priority accent bar), Paper Comet Labs (deadline in 24
hours, "Reminder · Deadline in 24 hours" strip), Indigo Teacup Studio
(Undated, no countdown).

### 2. Paste Inbox
Large "Raw invite" text field as the elevated priority card, a channel
selector with five options (Gmail, LinkedIn, Indeed, Internshala, WhatsApp —
nothing selected), and a primary "Save" capsule button with helper text
underneath. Empty state on entry.

### 3. Item detail + prep notes
Header with company and role. Fields: company, role, event time, deadline,
link, status, channel, type, source labels ("parser" / "user"), candidate
excerpts in paste order, the original paste as verbatim plain text, and an
editable prep note (blank until entered). Link candidates shown as radio-style
rows in paste order. A "Missing" status pill top-right. "Delete item" as a red
text action. Sample: Paper Comet Labs, two competing link candidates.

### 4. Needs a date
Stacked review cards for items with missing facts. Each card shows the blank
value alongside its flag ("Missing link", "Needs confirmation"). Event time is
the highlighted focus target on each card. Sample cards: Indigo Teacup Studio
(priority edge) and the "Friday 3 PM" case (excerpt shown, time unresolved,
link missing).

### 5. Settings
Rows grouped into elevated cards with hairline dividers, tinted icon tiles,
trailing switches and chevrons. Groups: Notification capture (priority group),
battery status and saver toggle, upload on mobile data toggle, quiet hours
(11 PM–7 AM), Notification Access status, battery optimisation state, listener
connection with one-tap fixes, "Why was this imported?", data export, "delete
my data". Unobserved health values stay blank. AI ingest section marked Held.

### 6. Onboarding
First-run guide in three steps ("Step 1 of 3" etc.): allow restricted settings
for sideloading, grant Notification Access (with the disclosure shown BEFORE
asking), battery Unrestricted / Autostart guidance only if a failure is
observed. Primary button "Open Notification Access", outlined "Open App info",
and "Finish setup" vs "Continue with manual paste" as alternate end states.
One primary CTA per state.

## Rules for the generation

- Use the exact labels, fields and sample content above. Do not invent
  companies, roles, dates or links. Missing values stay blank with a visible
  flag, never filled in.
- All six screens share one design system: same palette, type scale, radii,
  spacing and components.
- Keep every screen at phone size, single column, standard Material 3
  components only.
