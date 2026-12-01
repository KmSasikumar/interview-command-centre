# Day 3 · Wireframe redesign

1 Dec 2026 · Interview Command Centre

The six 390×844 wireframes translate [21st.dev](https://21st.dev/) card, badge, input, list and button patterns into a light Material 3 design for Jetpack Compose. They use the house accent, 1dp hairlines, 16dp card corners and a 3dp surface-variant edge for elevation. Each screen has one priority card marked by a left accent bar. The restrained palette and shared component sizing follow the shadcn/ui and ScrollTide principles in the local research note (`docs/research/ui-inspiration-from-reels.md`).

| Screen | 21st.dev pattern and visual treatment | Effect |
| --- | --- | --- |
| [Timeline](screens/timeline.svg) | A featured card above a divided list, with capsule filters and one floating paste action. Violet Lantern Works anchors Overdue. Paper Comet Labs and its reminder sit in the flat row under 20 May 2031, followed by Indigo Teacup Studio under Undated. | One soft, static accent border glow around the Overdue card, inspired by Libraries.dev’s border beam. |
| [Paste Inbox](screens/paste-inbox.svg) | Input card and select-menu patterns. The blank Raw invite field is the priority card. The open optional channel menu has five divided rows and a blank selection. Save sits above its helper. | None. |
| [Item detail](screens/item-detail.svg) | Detail-card and badge patterns. The company card carries a neutral Missing status pill, with source labels next to the parsed fields. Link choices use radio-style rows in paste order. The original paste and empty prep note have their own outlined surfaces. Delete item is a red text action. | None. |
| [Needs a date](screens/needs-a-date.svg) | Stacked review cards with inset field states. Both Event time fields get the same accent marker. Indigo’s card has the priority edge, and the Friday 3 PM case keeps its excerpt and missing-fact flags in a flat outlined card. | None. |
| [Settings](screens/settings.svg) | Grouped preferences and switch patterns. Notification capture is the priority group. Tinted icon tiles, hairlines, trailing actions and switches distinguish preferences from read-only health observations. The held AI actions share one row. | None. |
| [Onboarding](screens/onboarding.svg) | Permission callout, vertical stepper and capsule action patterns. The disclosure leads, followed by all three steps. A divider separates the granted-access reference state so each state has one primary action. | None. |

At the sample clock of 19 May 2031, 18:00 Asia/Kolkata, Today and Done are empty and omitted. When present, Today follows Overdue, future dates follow Today, and Undated comes last. Done, Offer and Rejected appear under a greyed, collapsed Done group within their display date, including Undated for items without a date.

The [Day 2 decisions](day-2-layout-decisions.md) govern entry-point navigation, deletion return destinations, missing-field focus and capture thresholds. The closed status selector’s seven options are recorded in the SVG description. The unsourced loading, empty and recovery copy listed in Day 2 remains open. AI ingest remains held pending the provider gate.
