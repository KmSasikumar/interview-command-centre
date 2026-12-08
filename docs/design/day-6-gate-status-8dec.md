# Day 6 · Design gate status

Tuesday 8 Dec 2026 · Interview Command Centre · Scheduled Build Day 2

**Design gate STILL NOT MET.** Owner agreement is still owed and Stage 3 remains blocked. HEAD is `1d516f5`, the 7 Dec gate-status commit. `git log --all 1d516f5..` returned zero commits. Section 5 of the owner sign-off record has **0 ticked and 10 unticked** boxes. A review of the repository found no recorded owner decision for any of the five items. [7 Dec gate status](day-6-gate-status-7dec.md) · [Owner sign-off record](day-6-owner-decisions.md)

## Five open owner sign-off items

| Item | Options and what they decide |
| --- | --- |
| [1. Timeline precedence](day-6-owner-decisions.md#1-timeline-precedence) | **Day 2 display-date grouping** keeps Overdue → Today → future dates → Undated, with API order within groups and event date determining the group when both dates exist. **Stage 2 global API order** displays rows in ascending `deadlineAt ?? eventAt` order, ties by ID and undated rows last, and requires redrawing the Timeline grouping. Both preserve the API response order. |
| [2. Companion check-in transport](day-6-owner-decisions.md#2-companion-check-in-transport) | **In-app only** requires choosing where the owner sees the check-in in ICC. **Defer to Build** leaves the channel and UI path open until they are settled before implementation. **Owner names another channel** requires specifying the channel and delivery path before implementation, preserving quiet hours and complying with AGENTS.md rule 8. |
| [3. Back after a successful paste](day-6-owner-decisions.md#3-back-after-a-successful-paste) | **Return to Timeline** skips the submitted form when going Back from item detail. **Return to Paste Inbox** follows the standard back stack. **Defer to Build** carries the Back destination forward as an open navigation decision. |
| [4. Friday 3 PM transitions](day-6-owner-decisions.md#4-friday-3-pm-transitions) | **Illustrate the transitions** adds the Timeline row, Item detail edit and post-resolution result for sign-off. The time stays blank until the user supplies the calendar date and time zone. After the edit, the missing link keeps the item in the missing-facts view and status stays as recorded. **Sign off with existing coverage** accepts the unresolved Needs a date wireframe and reviews the documented transitions in prose. |
| [5. Confirmation checklist](day-6-owner-decisions.md#5-confirmation-checklist) | **Confirm each fix** or **identify the specific change still needed** for each of the ten Day 6 fixes. All ten confirmations are open. |

The Day 2 layout and wireframe already use display-date grouping, while Stage 2 specifies API ordering. The owner still needs to choose display precedence. The check-in rules specify timing and quiet hours, with the delivery channel and UI path open. Day 2 documents the return to Timeline in the post-delete flow, and ordinary Back after a successful paste remains open. The Friday 3 PM behavior is documented in prose and the unresolved case is shown in the Needs a date wireframe. The owner still needs to choose the illustration coverage and confirm the ten fixes. [Day 2 layout decisions](day-2-layout-decisions.md) · [Day 5 design review](day-5-design-review.md) · [Day 6 fix record](day-6-design-fixes.md)

Items 1, 4 and 5 require the owner's call. Items 2 and 3 may be deferred to Build only if the owner explicitly chooses deferral.

## Build Day 2 after sign-off

1. Get the backend live first on Railway with SQLite on a persistent volume. Pass the restart test by verifying the data survives a restart.
2. Then build the app shell and Timeline against the live backend.

Build is scheduled for **7–17 Dec**, with **18 Dec as buffer**. The first two scheduled build days passed with Stage 3 blocked. **Nine scheduled build days remain after today (9–17 Dec inclusive)**, plus the 18 Dec buffer. [Stage plan](../stage-plan.md) · [App plan §5](../app-plan-30nov.md#5-build-order-owners-schedule-set-30-nov--replaces-my-earlier-dates)
