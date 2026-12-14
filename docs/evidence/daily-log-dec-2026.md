# ICC — Daily Log, December 2026

Owner order 30 Nov: record ALL of it for the submission — every chat and
how the work is done with Codex. The full record lives in
`docs/evidence/evidence-log.md` (repo rule 10: date, stage, model,
prompt summary, outcome, session id). This file is the day-to-day
progress log the owner checks daily.

Schedule (owner, 30 Nov): Design 1–6 Dec | Build 7–17 Dec (18 buffer) |
Testing 17–22 Dec | Review 22–24 Dec | Deploy + testing 24–28 Dec |
Submit 28 Dec if possible (deadline 29 Dec).

## 29 Nov 2026 — Challenge starts, Stage 1 done
- GFG Build with Codex 1-Month Challenge started. Project chosen: Interview Command Centre — one timeline for every interview/assessment across Gmail, LinkedIn, Indeed, Internshala, WhatsApp.
- Repo created 13:51 IST (public, KmSasikumar/interview-command-centre). Stage 1 Understand done in Codex + scaffold pushed, verified live. Evidence log: Stage 1 session + scaffold rows.
- Build with Codex 90-minute live workshop completed (certificate in 3–5 business days).
- Owner order 29 Nov evening: no intervention needed from him on the build; he sets the day-to-day plan on 30 Nov and I run it daily accordingly.

## 30 Nov 2026 — Stage 2 done, design plan, review loop, schedule set
- Stage 2 Design committed + pushed (b0a16ae, remote HEAD verified). Evidence log: Stage 2 session + commit rows.
- Whole design plan written (docs/design-plan-30nov.md): screens, endpoint (POST /api/ai-ingest), connection model (generated prompt → agentic AI → scheduled push every 2–3h → endpoint), wire schema v1.1, notification design, battery + settings screens.
- Research (supporting material only, not build work): notification feasibility (ChatGPT Deep Research + Gemini) + comparison; designer tools + deployment options (ChatGPT + Gemini) + comparisons. Docs in docs/research/.
- Codex loophole review loop, rounds 1–3 (session 01a22c00-5b4d-7ee0-b035-f634073035dc, stays open, do not close): Round 1 found 31 loopholes (8 critical, 19 major, 4 minor); Round 2 verified 9 resolved, 21 partial, 1 open, 12 new follow-ups; Round 3 left all 12 partial + 4 new criticals. Loop PARKED 30 Nov — the plan it reviewed was superseded by the owner's direction. Evidence log: all three rounds.
- Owner direction, set 30 Nov: ALL APP, NO WEBSITE (one Android app, native Compose, Material 3); app built FRESH in Codex from the repo's Stage 1 + Stage 2 design; Vibe Forge hackathon dropped; GFG 1-month challenge stands, submit by Tue 29 Dec 2026.
- Owner schedule, set 30 Nov: Design 1–6 Dec (whole layout, structure, flow — screens as images, accurate) | Build 7–17 Dec (18 buffer) | Testing 17–22 Dec | Review 22–24 Dec | Deploy + testing 24–28 Dec | Submit 28 Dec if possible (deadline 29 Dec). Stage plan (docs/stage-plan.md) and app plan (docs/app-plan-30nov.md §5) updated with his dates.
- Daily cron set: `icc-daily-build`, daily ~09:30 IST from 1 Dec — runs the day's stage, logs every Codex session, reports progress to main chat. Remove after the 28 Dec submission.
- Owner is present day to day to assist and check progress — progress reported daily.

## 1 Dec — Design, day 1
- **Screen inventory + navigation flow done** (Codex, gpt-6.2-sol): `docs/design/day-1-screen-inventory.md` — all 6 Android screens (Timeline, Paste Inbox, Item detail + prep notes, Needs a date, Settings, Onboarding) with exact fields, actions, states, endpoints from the Stage 2 contract, Friday 3 PM named case, and a navigation flow table. Every field traced to its source section; undecided layout choices (bottom nav vs nav rail, Today/Overdue/Done grouping, delete destination, focus field) marked "to decide in Day 2–3 layout work" instead of invented.
- **First two wireframes done**: `docs/design/screens/timeline.svg` + `paste-inbox.svg` (390×844, Material 3 light) — Timeline with Overdue/undated rows, countdown, due reminder, "Missing link" labels; Paste Inbox with empty raw-invite field and the five-channel selector open, nothing selected. Stage 2 fictional examples only (Violet Lantern Works, Paper Comet Labs, Indigo Teacup Studio). Verified: both SVGs parse, labels present, no invented fields.
- **One fix carried to Day 2**: inventory's Settings "battery used last 24h" line conflicts with the design-plan §14 (M20) correction — last-24h battery use is not available to a normal app; the screen should link to system battery settings instead. Day 2 to reconcile.
- **Note**: first Codex exec attempt died on a stdout pipe error before writing anything; re-run completed cleanly (exit 0). Session id + token usage were not reported by the CLI — recorded as unavailable in the evidence log.
- **Next (Day 2, 2 Dec)**: layout work — navigation pattern, Today/Overdue/Done grouping, remaining four screen wireframes (Item detail, Needs a date, Settings, Onboarding); provider-gate decision for AI ingest is also due 2 Dec per the app plan.

### 1 Dec — Design, day 2

- Recorded the navigation, Timeline grouping, detail deletion and missing-field focus decisions in `docs/design/day-2-layout-decisions.md`. Finalised the Settings health, system battery link, data controls and thresholds, plus onboarding disclosure and completion paths. Listed unsourced UI strings for Day 3.
- Wrote `item-detail.svg`, `needs-a-date.svg`, `settings.svg` and `onboarding.svg` in `docs/design/screens/`. XML and dimension checks passed for all four at 390×844. Compared the samples, candidate order and verbatim original paste against Stage 2. Verified protected pre-existing files by checksum.
- AI ingest **HOLD**. The repo contains no recorded 48-hour provider demonstration. Manual paste and notification capture proceed; the formal 2 Dec gate decision stays scheduled.
- The first run used a read-only sandbox and wrote no files. The resumed run wrote the seven Day 2 deliverables. Session 01a230a8-290c-7422-8db5-c78cdab2ff29; 33,065 tokens (first run); resumed-run usage not reported by the CLI.

## 1 Dec — Design, day 3

- Redrew all six 390×844 Material 3 wireframes using 21st.dev visual patterns. Timeline shows Overdue, 20 May 2031 and Undated. Today and Done are empty in the sample. The Overdue card has the only glow across the set.
- Recorded the per-screen design decisions in [Day 3 redesign notes](../design/day-3-redesign-notes.md). Verified all six SVGs programmatically against the original labels and sample content, including the verbatim paste and disclosure.
- Ran `npm test`. The docs-only scaffold has no package.json or npm test suite — no test suite exists, so no tests were run and none claimed passed.
- Committed as `stage-2: redesign wireframes from 21st.dev reference` and pushed to remote main; remote HEAD verified after push.

### 1 Dec — Design Round 2

- Applied one indigo Material 3 palette, a Roboto type scale and filled tonal surfaces across the six Android mockups. The Timeline Overdue card retains the set’s sole static glow.
- Parsed and rendered each 390×844 SVG. Compared visible text, text placement and control labels with Day 3, including link order, the fictional examples and the onboarding disclosure.
- Recorded the palette, type scale and per-screen references in [Round 2 design notes](../design/redesign-round-2-notes.md). Loading, empty and recovery copy remains open. AI ingest remains on HOLD.

## 2 Dec — Design, day 4
- **State copy done** (Codex, gpt-6.2-sol, session 01a234ea-badf-7252-b558-cbe9d02709c1): `docs/design/day-4-state-copy.md` — final loading, empty, error, retry, success and recovery copy for all six Android screens, resolving the Day 2 "unsourced strings" follow-ups. 45 strings sourced verbatim from the Stage 2 contract / Day 1–2 decisions / wireframes (exact API error bodies, delete confirmations, disclosure, "Companion silent since {time}", "Notification Access is missing."); 63 genuinely unsourced wordings recorded as OPEN decisions for the owner instead of invented — empty timeline, empty filtered list, retry labels, save/delete success announcements, export progress/failure, setup failure copy among them. All six SVGs re-verified parsing at 390×844; 48 pre-existing files unchanged by checksum.
- **AI ingest provider-gate decision — HOLD, gate NOT passed** (Codex, gpt-6.2-sol, session 01a234ed-39a1-75b1-8cbd-5aabfb895d72): `docs/design/ai-ingest-gate-decision-2dec.md`. No recorded 48-hour provider demonstration exists in the repo and no test endpoint exists (the backend is built fresh in Stage 3, 7–17 Dec), so there is no evidence to pass the gate on 2 Dec. Revisit criteria recorded: one named provider, account tier and task type; setup + two unattended runs against a test endpoint with valid Bearer auth and the exact v1.1 body + retry after a forced failure, sustained 48h. First choice ChatGPT Tasks on the owner's Plus plan (active through 29 Dec 2026); fallback Gemini Scheduled Actions. Stage 3 proceeds with manual paste + notification capture; `POST /api/ai-ingest`, prompt action, token rotation and "Check this" stay designed and unbuilt; AI ingest is first to cut if anything slips.
- **Note**: first Codex exec attempt today died the same way as 1 Dec (turn interrupted after ~10s on the stdout-pipe pattern, wrote nothing); re-run with output redirected to a file completed cleanly both times. No `npm test` — docs-only scaffold, no package.json, no test suite; none claimed passed.
- **Next (Day 5, 3 Dec)**: owner decisions on the 63 OPEN copy wordings (or defer to Build); remaining design refinement — final design review against Stage 2 + owner agreement of the design (the Design gate, due by 7 Dec); Build starts 7 Dec.

## 3 Dec — Design, day 5
- **Final design review done** (Codex, gpt-6.2-sol, session 01a23a10-7df6-7c10-8085-92421266047b): `docs/design/day-5-design-review.md` — full review of Days 1–4 against the Stage 2 contract + app plan. **5 wireframe mismatches** (Timeline omits missing channel/status/role flags on all three sample cards; Item detail flags "Event time · Missing" on an optional absent date; Settings carries a doc-reference line as helper copy). **58 of 63 Decided copy rows verified, 5 failed** — Paste Inbox "under 20,000 characters" (Stage 2 accepts exactly 20,000), Item detail tap-to-save covering null candidates (incl. Friday 3 PM), Needs-a-date empty wording scoped to dates only, Settings bulk-delete "All your data was deleted" (exports stay with the user), Onboarding "Lock ICC in Recents" (only after an observed failure, supported devices only). **3 unresolved contradictions**: Timeline grouping vs Stage 2 API order; candidate save scope (Day 4 unconditional tap-to-save vs Days 1–2 manual completion for null candidates); missing-view scope (all missing facts vs dates only). Battery correction and AI ingest HOLD confirmed resolved/recorded; companion check-in transport and post-save Back path remain open behaviour gaps.
- **Design gate checklist: 3 MET, 3 OWED, 2 OWNER DECISION.** MET: layout/structure/flow documented; state copy complete (45 Sourced + 63 Decided, 0 OPEN); AI ingest gate recorded (HOLD). OWED: six screens accurate to the contract (5 findings to fix); every field traced; owner agreement of the design. OWNER DECISION: the 5 failed copy wordings + Timeline precedence; the 2 behaviour gaps (or explicit deferral).
- **Record note**: the 63 copy wordings were decided 2 Dec by a Muse Spark subagent, not in Codex and not by the owner — today's Codex session verified them against their grounding sources instead of re-deciding them (58 verified, 5 failed and returned to the owner). The first Codex run today used a read-only sandbox and wrote nothing (same pattern as 1–2 Dec); the resumed run with workspace-write wrote the review. 63,540 + 77,783 tokens.
- **Committed + pushed**: `stage-2: design day 5 — final design review, gate checklist` (review + evidence/daily logs); the uncommitted 30 Nov stage-plan schedule update committed separately. Remote HEAD verified after push.
- **Next (Day 6, 4 Dec)**: owner decisions on the 5 failed copy wordings, Timeline precedence, and the 2 behaviour gaps; fix the 5 wireframe mismatches; owner agreement = the Design gate (due by 7 Dec). Build starts 7 Dec.

## 4 Dec — Design, day 6

- **Design fixes applied** (Codex, gpt-6.2-sol, session 01a23f39-5a19-7b02-b1cd-7a0df97ffbbb). Added the missing Timeline flags, cleared the optional event-time row in Item detail and removed the Quiet hours document reference. Corrected five Day 4 copy rows. Candidate save scope and missing-view scope are resolved. [Day 6 design fixes](../design/day-6-design-fixes.md)
- **Design gate unmet.** Owner agreement is owed. Timeline precedence, companion check-in transport, the post-save Back path and Friday 3 PM illustration coverage are open for sign-off. [Owner decisions](../design/day-6-owner-decisions.md)
- **Verification.** All six SVGs parsed at 390×844. The three untouched SVGs matched their original SHA-256 checksums. Regenerated the three affected PNGs and checked the workspace manifest. The scaffold has no npm test suite. No commit or push was made. 44,370 tokens.
- **Next (7 Dec).** Owner sign-off is due. Build is scheduled for 7–17 Dec.

## 5 Dec — Design, gate readiness

- **Gate readiness recorded** (Codex, gpt-6.2-sol, session 01a2445c-6835-7ee1-a898-60f3533275e7). Verified the five wireframe and five copy corrections in committed Day 6 and inventoried 30 untracked files. The v3 prompt contains only placeholder credentials. No real secret was found. [Gate status](../design/day-6-gate-status-5dec.md)
- **Design gate unmet.** Design work is complete and owner sign-off is the only remaining item before Build. All five sign-off entries remain open. [Owner decisions](../design/day-6-owner-decisions.md)
- **Verification.** All six SVGs parsed at 390×844. Three PNGs matched fresh renders pixel for pixel and three 2× PNGs matched on visual comparison. The workspace manifest showed only the new gate note and these two log appends. The scaffold has no npm test suite. No npm tests, commit or push.
- **Next (7 Dec).** Owner sign-off is due. Build is scheduled for 7–17 Dec.

## 6 Dec — Design, day 6 close-out

- **Design close-out recorded** (Codex, gpt-6.2-sol, session 01a24983-2739-7342-80b6-c0db1913003c, 49,365 tokens). The scheduled Design phase closes today. The five wireframe and five copy corrections are present in committed HEAD `bb35a42`. [Gate status](../design/day-6-gate-status-6dec.md)
- **Design gate NOT MET.** No owner sign-off is recorded. All five entries remain open and are due 7 Dec. [Owner decisions](../design/day-6-owner-decisions.md)
- **Verification.** All six committed SVGs parsed at 390×844. The tracked tree was initially clean, with 17 pre-existing untracked files. SHA-256 verified all 35 tracked files outside the two log appends. The docs-only scaffold has no `package.json` or npm test suite. No npm tests, commit or push.
- **Next (7 Dec).** Build is scheduled for 7–17 Dec. Items 2 and 3 have a documented Defer to Build option for the owner to choose. Items 1, 4 and 5 require the owner's call and must not be defaulted.

## 7 Dec — Build, day 1

- **Design gate STILL NOT MET.** Owner sign-off remains outstanding. All five sign-off items are open and 0 of 10 confirmations are ticked. Local Git history ends at a1586b8. [7 Dec gate status](../design/day-6-gate-status-7dec.md)
- **Stage 3 blocked pending owner sign-off.** Once agreed, get the backend live on Railway with a persistent volume and pass the restart test, then build the app shell and Timeline. Build is scheduled for 7–17 Dec with 18 Dec as buffer. Each day waiting uses one scheduled build day.
- **Session record.** Codex, gpt-6.2-sol, session 01a24ea8-9af4-70c3-aec5-c797f59b42e7, 37,356 tokens (per CLI output). No tests, commit or push.

## 8 Dec — Build, day 2

- **Design gate STILL NOT MET.** Section 5 has 0 ticked and 10 unticked confirmations. HEAD is `1d516f5`, with zero later commits in available Git history. No owner decision is recorded for any of the five sign-off items. [8 Dec gate status](../design/day-6-gate-status-8dec.md)
- **Stage 3 remains blocked.** Nine scheduled build days remain after today (9–17 Dec inclusive), with 18 Dec as buffer. On owner sign-off, get the backend live on Railway with a persistent volume and pass the restart test, then build the app shell and Timeline.
- **Session record.** Codex, gpt-6.2-sol, session 01a253e4-1816-7121-a82a-d48ebd9df1d8, 26,138 tokens (per CLI output; session note said unavailable — parent correction). No npm tests, commit or push.
- **Run note.** The first Codex exec attempt stalled ~28 min on stdin ("Reading additional input from stdin...") and was killed; re-run with stdin closed (`</dev/null`) completed in ~82 s. Same stdin-close fix applies to future runs.
- **Design gate MET — owner signed off 8 Dec 2026 (main chat).** The owner approved the scored picks from a 6-LLM consultation (Dot, Gemini 2.5 Flash, Qwen3-30B, gpt-oss-120b, DeepSeek V4.1 Flash, Kiro Claude Opus 5.5): Timeline Stage 2 global API order, check-in in-app only, Back to Timeline, illustrate Friday 3 PM, all 10 fixes confirmed with the Needs-a-date wording aligned. All 10 boxes ticked. [Owner sign-off](../design/day-6-owner-decisions.md) · [8 Dec gate status](../design/day-6-gate-status-8dec.md)
- **Stage 3 unblocked.** Next: backend live on Railway with SQLite on a persistent volume + restart test, then app shell and Timeline. Two design artifacts owed alongside Build: Timeline grouping redraw, Friday 3 PM three-state illustration.
- **Verification.** Docs-only sign-off edit (4 files). No SVG, PNG or code changed. No `package.json` or npm test suite exists, so no tests were run.

## 14 Dec — Stage 3 Build

- **Owner-approved build started.** Implemented the six-screen manual paste workflow, deterministic parser, SQLite evidence and notes, chronological timeline, missing-fact review, in-app reminders and check-in, export and typed deletion. [Build guide](../stage-3-build.md)
- **Verification.** Installed from local npm cache and confirmed clean offline installation from the lockfile. All 17 tests passed with isolated data. Backend TypeScript and frontend production builds passed. A jsdom smoke check covered onboarding through deletion. Live port and Chromium checks were blocked by the sandbox.
- **Session record.** GPT-6, Codex CLI 0.164.0-alpha.9. Exact model identifier unavailable. No commit or push.
