# Day 6 · Design gate status

Tuesday 8 Dec 2026 · Interview Command Centre · Scheduled Build Day 2

**Design gate MET — owner signed off 8 Dec 2026.** Stage 3 is unblocked. HEAD was `1d516f5` at the morning check (0/10 confirmations ticked, no sign-off commit); the owner then approved the scored picks from a 6-LLM consultation and all 10 boxes are now ticked. [7 Dec gate status](day-6-gate-status-7dec.md) · [Owner sign-off record](day-6-owner-decisions.md)

## Five owner sign-off items — DECIDED 8 Dec 2026

| Item | Owner decision |
| --- | --- |
| [1. Timeline precedence](day-6-owner-decisions.md#1-timeline-precedence) | **Stage 2 global API order (Option B).** Scored 3–3 across the 6 LLMs; tiebreak — one ascending sort already produces Overdue → Today → future → Undated, deterministic and testable, matching the Stage 2 API contract; group headers drawn on top. Follow-up owed: redraw the Timeline grouping in `timeline.svg`. |
| [2. Companion check-in transport](day-6-owner-decisions.md#2-companion-check-in-transport) | **In-app only (Option A).** Unanimous 6/6. Follow-up owed: define where the owner sees the check-in in ICC, in Build. |
| [3. Back after a successful paste](day-6-owner-decisions.md#3-back-after-a-successful-paste) | **Return to Timeline (Option A).** 5–1 across the 6 LLMs. |
| [4. Friday 3 PM transitions](day-6-owner-decisions.md#4-friday-3-pm-transitions) | **Illustrate the transitions (Option A).** 5–1 across the 6 LLMs. Follow-up owed: add the Timeline row, Item detail edit and post-resolution result wireframes. |
| [5. Confirmation checklist](day-6-owner-decisions.md#5-confirmation-checklist) | **All 10 confirmed.** Needs-a-date empty message aligned to "No items need a date or have other missing facts." |

The 6-LLM consultation: OpenAI Dot "Dummy", Google Gemini 2.5 Flash, Nebius Qwen3-30B, Azure gpt-oss-120b, Nebius DeepSeek V4.1 Flash, Kiro Claude Opus 5.5 (browser). Qwen's own API could not be consulted (HTTP 403, account-level). Kiro CLI could not be used (account suspended); the browser version worked with no suspension shown.

## Build Day 2 after sign-off

1. Get the backend live first on Railway with SQLite on a persistent volume. Pass the restart test by verifying the data survives a restart.
2. Then build the app shell and Timeline against the live backend.

Build is scheduled for **7–17 Dec**, with **18 Dec as buffer**. The first two scheduled build days passed with Stage 3 blocked. **Nine scheduled build days remain after today (9–17 Dec inclusive)**, plus the 18 Dec buffer. Two design artifacts are owed alongside Build: the Timeline grouping redraw and the Friday 3 PM three-state illustration. [Stage plan](../stage-plan.md) · [App plan §5](../app-plan-30nov.md#5-build-order-owners-schedule-set-30-nov--replaces-my-earlier-dates)
