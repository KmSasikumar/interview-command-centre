# Day 6 · Design gate status

5 Dec 2026 · Interview Command Centre · Checked against committed HEAD `9fc2c95`

**Design work is complete. Owner sign-off is the only remaining item before Build, scheduled to start 7 Dec. The Design gate is NOT met. Owner agreement is still owed.**

## Design gate checklist · due 7 Dec

| Gate item | Status | Evidence |
| --- | --- | --- |
| Whole layout, structure and flow documented | **PASS · MET** | App plan §§2–5 records one native Android app using Kotlin, Jetpack Compose and Material 3, with no website or WebView. Day 1 documents the screen inventory and navigation flow. Day 2 and both redesign notes record the layout. |
| All six screens drawn as images and accurate to the contract | **PASS · AWAITING OWNER CONFIRMATION** | All five SVG corrections and the six PNG checks passed below. Friday 3 PM illustration coverage awaits owner confirmation. |
| Every field, action and state traced to Stage 2 or a recorded decision | **PASS for Day 6 changes · AWAITING OWNER CONFIRMATION** | The scope check passed below. Timeline precedence and the behavior gaps remain open. |
| State copy inventory complete | **PASS · OWNER TO CONFIRM** | 45 Sourced rows and 63 reviewed wording rows, comprising 58 Decided and 5 Corrected (Day 6). Zero OPEN rows. All five corrections passed below. |
| AI ingest gate decision recorded | **PASS · MET** | The [2 Dec provider gate](ai-ingest-gate-decision-2dec.md) records HOLD at line 3. |
| Owner agreement to the design | **OWED** | Sign-off remains open. |
| Resolve copy and Timeline precedence before Build | **OWNER DECISION** | The five copy corrections passed verification. Timeline precedence and owner confirmation remain open. |
| Close remaining behavior gaps or explicitly defer them | **OWNER DECISION** | The owner sign-off record covers the remaining items. |

## Committed Day 6 verification

| Check | Result | Exact evidence |
| --- | --- | --- |
| Timeline · Violet Lantern Works | **PASS** | `screens/timeline.svg:47` identifies the card. Lines 55 and 57 add “Missing channel” and “Missing status”. |
| Timeline · Paper Comet Labs | **PASS** | `screens/timeline.svg:60` identifies the card. Lines 71 and 73 add “Missing role” and “Missing status”. |
| Timeline · Indigo Teacup Studio | **PASS** | `screens/timeline.svg:76` identifies the card. Lines 82 and 84 add “Missing channel” and “Missing status”. |
| Item detail · optional event time | **PASS** | The full `screens/item-detail.svg` contains no “Event time · Missing”. Lines 35–38 show the gap between the divider at y=153 and the deadline at y=205. The event-time row is blank and unflagged. |
| Settings · Quiet hours | **PASS** | The full `screens/settings.svg` contains no “See Day 2 capture thresholds”. At lines 110–111 the Quiet hours label is followed by the divider. |
| SVG structure | **PASS** | XML parsing succeeded for all six committed files. Line 1 of each SVG in the render table declares width 390, height 844 and viewBox `0 0 390 844`. Each workspace SVG is byte-identical to its committed copy. |
| Paste Inbox · inline validation | **PASS** | `day-4-state-copy.md:37` carries **Corrected (Day 6)** and “Invite must be 20,000 characters or fewer.” The limit is measured in Unicode code points. Matches `day-6-design-fixes.md:25`. |
| Item detail · candidate confirmation | **PASS** | `day-4-state-copy.md:68` carries **Corrected (Day 6)**. Tapping a complete candidate selects and saves it at once. A null-valued candidate is evidence for manual completion (for example, “Friday 3 PM”). Tapping it opens manual completion without saving. Matches `day-6-design-fixes.md:26` with quotation marks adapted to the surrounding prose. |
| Needs a date · missing-facts empty state | **PASS** | `day-4-state-copy.md:87` carries **Corrected (Day 6)** and “No items have missing facts.” Matches `day-6-design-fixes.md:27`. |
| Settings · bulk delete success | **PASS** | `day-4-state-copy.md:132` carries **Corrected (Day 6)** and “Your ICC-managed data was deleted.” Matches `day-6-design-fixes.md:28`. |
| Onboarding · Recents recovery | **PASS** | `day-4-state-copy.md:155` carries **Corrected (Day 6)** and “If ICC has had a background failure and your device supports it, lock ICC in Recents.” Matches `day-6-design-fixes.md:29`. |
| Scope and source trace | **PASS** | The eight-file Day 6 commit contains only corrections, sign-off records and evidence logs. No invented field, endpoint, screen or sample value appeared in the diff. The unchanged `../stage-2-design.md:13–17,39–44,53,57,86,104,123–125` supplies the five tables, six endpoints, missing-fact rules, input limit, Friday case, 24-hour reminders and fixture values. The copy and wireframe sources are recorded at `day-6-design-fixes.md:11–15,25–29`, including `day-2-layout-decisions.md:23,34,42` for deletion scope, Quiet hours and device recovery. The new owner record lists open choices. |

### Local PNG renders

Read each PNG’s actual dimensions, checked that its modification time was at least as recent as its SVG's, and generated a fresh render at the same scale in temporary storage using the installed librsvg and Cairo libraries. The 1× files match decoded RGB pixels exactly. The 2× files match visible content and layout on side-by-side inspection, with text and edge rasterization differences. No stale content was found and no workspace PNG needed regeneration.

| Files in `docs/design/screens/` | PNG size | Result |
| --- | --- | --- |
| `item-detail.svg:1` / `item-detail.png` | 390×844 | **PASS** · Exact pixel match. |
| `needs-a-date.svg:1` / `needs-a-date.png` | 780×1688 | **PASS** · 2× visual match. |
| `onboarding.svg:1` / `onboarding.png` | 780×1688 | **PASS** · 2× visual match. |
| `paste-inbox.svg:1` / `paste-inbox.png` | 780×1688 | **PASS** · 2× visual match. |
| `settings.svg:1` / `settings.png` | 390×844 | **PASS** · Exact pixel match. |
| `timeline.svg:1` / `timeline.png` | 390×844 | **PASS** · Exact pixel match. |

## Owner sign-off pointers

- [Timeline precedence](day-6-owner-decisions.md#1-timeline-precedence) · due 7 Dec
- [Companion check-in transport](day-6-owner-decisions.md#2-companion-check-in-transport) · due 7 Dec
- [Back after a successful paste](day-6-owner-decisions.md#3-back-after-a-successful-paste) · due 7 Dec
- [Friday 3 PM transitions](day-6-owner-decisions.md#4-friday-3-pm-transitions) · due 7 Dec
- [Confirmation checklist](day-6-owner-decisions.md#5-confirmation-checklist) · due 7 Dec

## Untracked inventory

Reviewed the 30 starting untracked files. Scanned document text, extracted PDF text and binary files for credential patterns, and visually reviewed the PNG screens. No real secret was found. The v3 prompt uses `[ENDPOINT]` and `[TOKEN]` placeholders at `../research/companion-prompt.md:61–66,93`. Classifications describe the evidence pack and leave the files in place.

| Path relative to `docs/` | Classification | Reason |
| --- | --- | --- |
| `app-plan-30nov.md` | BELONGS IN REPO | Owner’s native app plan and schedule cited by the design. |
| `data-pack-30nov.md` | STAYS OUT | Working research pack centered on the superseded build fork. |
| `design-plan-30nov.md` | BELONGS IN REPO | Historical plan with cited companion decisions and wire grammar. |
| `draft-plan-30nov.md` | STAYS OUT | Superseded fork and schedule draft. |
| `loopholes-round1.md` | BELONGS IN REPO | First Codex design review and source for the plan amendments. |
| `loopholes-round2.md` | BELONGS IN REPO | Codex verification of the amendments and remaining issues. |
| `loopholes-round3.md` | BELONGS IN REPO | Codex follow-up and fixture verdicts. |
| `notification-companion-design.md` | BELONGS IN REPO | Referenced notification behavior and correction record. |
| `design/round-2-brief.md` | BELONGS IN REPO | Input brief documenting the six-screen redesign constraints. |
| `design/stitch-first-generation.pdf` | STAYS OUT | Superseded generated preview of the first Stitch pass. |
| `design/screens/item-detail.png`, `needs-a-date.png`, `onboarding.png`, `paste-inbox.png`, `settings.png`, `timeline.png` | STAYS OUT | Six generated previews reproducible from tracked SVGs. |
| `research/companion-prompt.md` | BELONGS IN REPO | Referenced AI ingest prompt history with placeholder credentials. |
| `research/deployment-comparison-30nov.md` | BELONGS IN REPO | Supporting decision record for persistence and APK distribution. |
| `research/deployment-chatgpt-30nov.md`, `deployment-gemini-30nov.md`, `deployment-general-30nov.md` | STAYS OUT | Raw deployment inputs summarized in the comparison and plan. |
| `research/designer-comparison-30nov.md` | BELONGS IN REPO | Supporting record for the design tool selection. |
| `research/designer-chatgpt-30nov.md`, `designer-gemini-30nov.md` | STAYS OUT | Raw designer-tool inputs summarized in the comparison. |
| `research/model-comparison-30nov.md` | STAYS OUT | Comparison tied to the superseded build fork. |
| `research/notification-comparison-30nov.md` | BELONGS IN REPO | Supporting decision record for notification feasibility. |
| `research/notification-chatgpt-30nov.md`, `notification-gemini-30nov.md` | STAYS OUT | Raw feasibility inputs summarized in the comparison and design. |
| `research/stitch-brief.md` | BELONGS IN REPO | First-pass generation input for the design history. |
| `research/ui-inspiration-from-reels.md` | BELONGS IN REPO | Design research cited by the Round 2 notes. |

## SHA-256 and execution record

**PASS.** Used Day 5's method of sorting regular workspace paths outside `.git` and hashing each file. The full before manifest covered 53 files and had digest `7b0044a46c516f1da89ab8ba164ca01a90172405ad9078de0f3761d897f2eaf3`. The after comparison found one addition (this note) and two edits (the required evidence logs). All 51 other pre-existing files matched before and after. Their sorted manifest digest was `8831c54fa576114afb6aeb698254d686c81410ac0fcef8faafa2e16a62222ade`.

The docs-only scaffold has no `package.json` or npm test suite. No npm tests were run. No commit or push was made.
