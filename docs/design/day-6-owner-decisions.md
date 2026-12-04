# Day 6 · Owner sign-off

4 Dec 2026 · Interview Command Centre · Design gate due 7 Dec

All choices below are open. Owner agreement is the Design gate.

## 1. Timeline precedence

| Option | Consequence |
| --- | --- |
| Day 2 display-date grouping | Keep Overdue → Today → future dates → Undated, with API order within each group. An item with both dates groups by event date, so it can move relative to global API order. |
| Stage 2 global API order | Show rows in ascending `deadlineAt ?? eventAt` order, with ties by ID and undated rows last. Redraw the grouping in [timeline.svg](screens/timeline.svg) to reflect that precedence. |

Both choices preserve the Stage 2 API response order. [Day 2 Navigation and Timeline](day-2-layout-decisions.md#navigation-and-timeline) · [Stage 2 §§2–3](../stage-2-design.md#3-screens)

## 2. Companion check-in transport

Day 2 specifies a best-effort plain check-in and quiet-hour rules. The channel and UI path are open. Stage 2 reminders are in-app only, and AGENTS.md rule 8 prohibits sending messages on the user's behalf. [Day 2 Capture thresholds](day-2-layout-decisions.md#capture-thresholds) · [Stage 2 In-app reminders](../stage-2-design.md#in-app-reminders) · [AGENTS.md](../../AGENTS.md)

| Option | Consequence |
| --- | --- |
| In-app only | Define where the owner sees the check-in in ICC. It has no delivery outside the app. |
| Defer to Build | Carry the channel and UI path into Build as open design work before implementing the check-in. |
| Owner names another channel | Specify the channel and its delivery path before implementation. It must preserve the quiet-hour rule and comply with rule 8. |

## 3. Back after a successful paste

| Option | Consequence |
| --- | --- |
| Return to Timeline | Match post-delete routing for detail opened after a paste. Back bypasses the submitted form. |
| Return to Paste Inbox | Use the standard back stack. Back returns to the preceding screen. |
| Defer to Build | Carry the ordinary Back destination into Build as an open navigation decision. |

[Day 1 Navigation flow](day-1-screen-inventory.md#navigation-flow) · [Day 2 Item detail and missing facts](day-2-layout-decisions.md#item-detail-and-missing-facts) · [Day 5 remaining behavior gaps](day-5-design-review.md#remaining-behavior-gaps)

## 4. Friday 3 PM transitions

| Option | Consequence |
| --- | --- |
| Illustrate the transitions | Add the Timeline row, Item detail edit and post-resolution result for sign-off. Show the time blank until the user supplies the calendar date and time zone. After the time edit, the missing link keeps the item in the missing-facts view and status stays as recorded. |
| Sign off with existing coverage | Use the unresolved Needs a date wireframe and review the documented transitions in prose. |

[Stage 2 §3, named case](../stage-2-design.md#3-screens) · [Day 5 gate checklist](day-5-design-review.md#4-design-gate-checklist--due-7-dec)

## 5. Confirmation checklist

Confirm each fix or identify the specific change still needed. The [Day 6 fix record](day-6-design-fixes.md) contains the exact copy and sources.

- [ ] Timeline, Violet Lantern Works. Added Missing channel and Missing status.
- [ ] Timeline, Paper Comet Labs. Added Missing role and Missing status.
- [ ] Timeline, Indigo Teacup Studio. Added Missing channel and Missing status.
- [ ] Item detail. Paper's optional event-time row is blank and unflagged.
- [ ] Settings. Removed the Quiet hours document reference.
- [ ] Paste Inbox. The validation copy includes the 20,000-character maximum.
- [ ] Item detail. Complete candidates save on tap. Null-valued candidates open manual completion.
- [ ] Needs a date. The empty message covers all missing facts.
- [ ] Settings. Bulk deletion success refers to ICC-managed data.
- [ ] Onboarding. Recents recovery is conditional on an observed background failure and device support.

Owner agreement is still owed.
