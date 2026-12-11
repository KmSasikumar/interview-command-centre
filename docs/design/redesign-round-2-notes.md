# Day 3 · Design Round 2

1 Dec 2026 · Interview Command Centre · 390×844 Android mockups

## Light Material 3 palette

| Role | Hex |
| --- | --- |
| Primary | `#4F46E5` |
| On primary | `#FFFFFF` |
| Primary container | `#E3DFFF` |
| On primary container | `#21186C` |
| Surface | `#FCFAFF` |
| Surface container low | `#F3F1FA` |
| Surface container high | `#EAE7F3` |
| On surface | `#1B1B25` |
| On surface variant | `#474653` |
| Outline | `#777583` |
| Tonal edge and hairline | `#D7D2E4` |
| Priority card surface | `#EEE9FF` |
| Error | `#BA1A1A` |
| Error container | `#FFDAD6` |
| On error container | `#410002` |

Primary indigo is the sole decorative accent. It marks the priority edge and the Timeline hero’s static border glow. Error red conveys overdue timing or a destructive action. Icon tiles and focused fields use the primary container pair.

| Pill state | Fill | Text |
| --- | --- | --- |
| Overdue | `#FFDAD6` | `#410002` |
| Today | `#D8D3FF` | `#281B79` |
| Upcoming | `#E3DFFF` | `#21186C` |
| Done, including the collapsed group header | `#E3E5E1` | `#444943` |
| Offer | `#DCEBDD` | `#304D37` |
| Rejected | `#E9E3DF` | `#514541` |
| Missing | `#E5E3EC` | `#42414D` |

Overdue, upcoming and missing are visible in the samples. Today and the completed states have palette assignments for when those groups contain items. Timing pills describe the countdown, while the stored status follows the Stage 2 contract.

## Type and spacing

| Role | Roboto size | Weight |
| --- | --- | --- |
| Screen title | 22sp | 600 |
| Card title | 16sp | 600 |
| Body and values | 14sp | 400 |
| Captions, source labels and filters | 12sp | 400 |
| Section labels and compact trailing actions | 12sp | 600 |
| Buttons, focus labels and countdown pills | 14sp | 600 |

Each screen uses a 64dp full-width app bar and a 16dp screen inset. The shared spacing rhythm uses 12dp between groups and 8dp within components where the existing positions allow. Day 3 coordinates retain the larger gaps around date headings and anchored actions. Main cards use 16dp corners. A 1dp tonal edge gives raised surfaces definition, with the stronger fill and indigo edge marking the priority card.

## What changed from Day 3

| Screen | Round 2 treatment | 21st.dev pattern carried forward |
| --- | --- | --- |
| [Timeline](screens/timeline.svg) | The Overdue hero has a stronger fill, error-tonal countdown, indigo edge and the original static glow. Paper Comet Labs and Indigo Teacup Studio get flat tonal surfaces at their original positions. The reminder strip, filters, missing-link pills and extended FAB use the shared colors. | Featured card, capsule filters and a divided list |
| [Paste Inbox](screens/paste-inbox.svg) | An inset tonal input marks the blank Raw invite area. Five divided menu rows retain their open, unselected state. Save uses the primary fill above its existing helper. | Input card, select menu and capsule action |
| [Item detail](screens/item-detail.svg) | The company card has a neutral Missing badge and visible parser labels. The link candidates retain their radio-style rows and the existing user source annotation. Original paste and the blank prep note sit on separate tonal surfaces. | Detail card, status badge and radio list |
| [Needs a date](screens/needs-a-date.svg) | Both Event time rows use the same primary-tonal focus marker. Indigo has the priority edge. Friday 3 PM stays on a flat tonal review card with its original excerpt and flags. | Stacked review cards and inset field states |
| [Settings](screens/settings.svg) | Filled preferences groups use tinted icon tiles, hairlines and trailing controls. Notification capture leads with the priority fill and edge. The held actions share a muted row. | Grouped preferences, icon rows and switches |
| [Onboarding](screens/onboarding.svg) | The disclosure leads on a raised tonal card. Tinted markers define the three-step rail. The permission shortcut is primary, App info is outlined and manual paste is tonal. Finish setup is primary in the separate granted-access panel. | Permission callout, vertical stepper and capsule actions |

The pattern names refer to the [Day 3 redesign](day-3-redesign-notes.md) and [local research](../research/ui-inspiration-from-reels.md). The [Day 2 decisions](day-2-layout-decisions.md) still govern grouping, navigation, missing-field focus and companion behavior. Loading, empty and recovery wording remains open. AI ingest remains on HOLD.
