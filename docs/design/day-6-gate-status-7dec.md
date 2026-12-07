# Day 6 · Design gate status

Monday 7 Dec 2026 · Interview Command Centre · Scheduled Build Day 1

**Design gate STILL NOT MET.** Stage 3 cannot start until the owner signs off on the design. The [6 Dec close-out](day-6-gate-status-6dec.md) recorded owner agreement as the sole remaining gate requirement. HEAD is `a1586b8`, and the available Git history contains no later commit. The [confirmation checklist](day-6-owner-decisions.md#5-confirmation-checklist) has **0 of 10** boxes ticked, the same count as on 6 Dec.

## Five open owner sign-off items

| Item | Options and what they decide |
| --- | --- |
| [1. Timeline precedence](day-6-owner-decisions.md#1-timeline-precedence) | **Day 2 display-date grouping** keeps Overdue → Today → future dates → Undated, with API order within groups and event date determining the group when both dates exist. **Stage 2 global API order** displays rows in ascending `deadlineAt ?? eventAt` order, ties by ID and undated rows last, and requires redrawing the Timeline grouping. Both preserve the API response order. |
| [2. Companion check-in transport](day-6-owner-decisions.md#2-companion-check-in-transport) | **In-app only** requires choosing where the owner sees the check-in in ICC. **Defer to Build** leaves the channel and UI path open until they are settled before implementation. **Owner names another channel** requires specifying the channel and delivery path before implementation, preserving quiet hours and complying with AGENTS.md rule 8. |
| [3. Back after a successful paste](day-6-owner-decisions.md#3-back-after-a-successful-paste) | **Return to Timeline** skips the submitted form when going Back from item detail. **Return to Paste Inbox** follows the standard back stack. **Defer to Build** carries the Back destination forward as an open navigation decision. |
| [4. Friday 3 PM transitions](day-6-owner-decisions.md#4-friday-3-pm-transitions) | **Illustrate the transitions** adds the Timeline row, Item detail edit and post-resolution result for sign-off. The time stays blank until the user supplies the calendar date and time zone. After the edit, the missing link keeps the item in the missing-facts view and status stays as recorded. **Sign off with existing coverage** accepts the unresolved Needs a date wireframe and reviews the documented transitions in prose. |
| [5. Confirmation checklist](day-6-owner-decisions.md#5-confirmation-checklist) | **Confirm each fix** or **identify the specific change still needed** for each of the ten Day 6 fixes. All ten confirmations are open. |

Items 2 and 3 offer explicit deferral to Build. Either deferral requires the owner's choice.

## Build Day 1 after sign-off

1. Get the backend live first on Railway with SQLite on a persistent volume. Pass the restart test by verifying the data survives a restart.
2. Then build the app shell and Timeline against the live backend.

Build is scheduled for **7–17 Dec**, with **18 Dec as buffer**. Every day spent waiting for sign-off uses one scheduled build day. [Stage plan](../stage-plan.md) · [App plan §5](../app-plan-30nov.md#5-build-order-owners-schedule-set-30-nov--replaces-my-earlier-dates)
