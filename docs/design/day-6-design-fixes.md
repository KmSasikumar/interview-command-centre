# Day 6 · Design fixes

4 Dec 2026 · Interview Command Centre · Design gate due 7 Dec

**The Design gate is MET — owner signed off 8 Dec 2026.** Build is unblocked. Two design artifacts are still owed: the Timeline grouping redraw for API-order precedence, and the Friday 3 PM three-state illustration. [Owner sign-off](day-6-owner-decisions.md) · [App plan §5](../app-plan-30nov.md#5-build-order-owners-schedule-set-30-nov--replaces-my-earlier-dates)

## Wireframe fixes

| Finding | Change | Grounding |
| --- | --- | --- |
| [Timeline](screens/timeline.svg), Violet Lantern Works | Added “Missing channel” and “Missing status” in neutral pills and extended the Overdue card to fit them. | [Stage 2 §§2–3](../stage-2-design.md#2-rest-api), missing flags, and [§5](../stage-2-design.md#5-parser-rules-and-worked-examples), interview fixture. |
| [Timeline](screens/timeline.svg), Paper Comet Labs | Added “Missing role” and “Missing status” in neutral pills and extended the dated card to fit them. | [Stage 2 §§2–3](../stage-2-design.md#2-rest-api), missing flags, and [§5](../stage-2-design.md#5-parser-rules-and-worked-examples), assessment fixture. |
| [Timeline](screens/timeline.svg), Indigo Teacup Studio | Added “Missing channel” and “Missing status” beside “Missing link”. | [Stage 2 §§2–3](../stage-2-design.md#2-rest-api), missing flags, and [§5](../stage-2-design.md#5-parser-rules-and-worked-examples), screening fixture. |
| [Item detail](screens/item-detail.svg), Paper Comet Labs | Removed “Event time · Missing”, leaving the row blank and unflagged. | [Stage 2 §2](../stage-2-design.md#2-rest-api), optional absent dates, and [§5](../stage-2-design.md#5-parser-rules-and-worked-examples), assessment fixture. |
| [Settings](screens/settings.svg), Quiet hours | Removed “See Day 2 capture thresholds”. The threshold rule stays in the design. | [Day 5 §1](day-5-design-review.md#1-wireframes-against-the-stage-2-contract), Settings finding, and [Day 2 Capture thresholds](day-2-layout-decisions.md#capture-thresholds), quiet-hour rule. |

The SVGs retain the Round 2 indigo palette and Roboto type scale. The Timeline Overdue card has the only static glow. All existing Timeline labels and values kept their positions. [Round 2 design notes](redesign-round-2-notes.md)

## State copy corrections

The five rows carry **Corrected (Day 6)** in the [Day 4 inventory](day-4-state-copy.md).

| Row | Old wording → new wording | Grounding |
| --- | --- | --- |
| Paste Inbox · Inline validation | “Invite must be under 20,000 characters.” → “Invite must be 20,000 characters or fewer.” The row defines the count in Unicode code points and keeps the other three messages. | [Stage 2 §2, Validation](../stage-2-design.md#validation) · [Day 2 Control and state copy](day-2-layout-decisions.md#control-and-state-copy) |
| Item detail · Candidate confirmation | “No separate confirmation control. Tapping a candidate selects and saves it at once.” → “Tapping a complete candidate selects and saves it at once. A null-valued candidate is evidence for manual completion (for example, ‘Friday 3 PM’). Tapping it opens manual completion without saving.” | [Stage 2 §3](../stage-2-design.md#3-screens) and [§5](../stage-2-design.md#5-parser-rules-and-worked-examples) · [Day 1 Item detail](day-1-screen-inventory.md#item-detail--prep-notes) · [Day 2 Item detail and missing facts](day-2-layout-decisions.md#item-detail-and-missing-facts) |
| Needs a date · Empty / no matches for `view=missing` | “No items need a date.” → “No items have missing facts.” → owner-approved alignment 8 Dec 2026: “No items need a date or have other missing facts.” It names the date to match the view title while keeping the all-missing-facts scope. | [Stage 2 §§2–3](../stage-2-design.md#2-rest-api) · [Day 2 Control and state copy](day-2-layout-decisions.md#control-and-state-copy) |
| Settings · Bulk delete success | “All your data was deleted.” → “Your ICC-managed data was deleted.” Downloaded exports remain with the user. | [Day 2 Settings, Bulk deletion](day-2-layout-decisions.md#settings) |
| Onboarding · Device-specific recovery instructions | “Lock ICC in Recents so it stays running.” → “If ICC has had a background failure and your device supports it, lock ICC in Recents.” The Battery and Autostart instructions retain their wording and conditions. | [Day 2 Onboarding](day-2-layout-decisions.md#onboarding) |

## Contradiction dispositions

- **Resolved by correction · Candidate save scope.** Complete candidates save on tap. A null-valued candidate opens manual completion without saving.
- **Resolved by correction · Missing-view scope.** The empty state covers every fact required by `view=missing`.
- **Resolved by owner decision 8 Dec 2026 · Timeline ordering.** Stage 2 global API order; the Day 2 group headers are drawn on top of it. [Owner decision 1](day-6-owner-decisions.md#1-timeline-precedence)

## Design gate checklist · due 7 Dec

| Gate item | Status | Evidence |
| --- | --- | --- |
| Whole layout, structure and flow documented | **MET** | App plan §§2–5, Day 1 inventory and navigation flow, Day 2 screen decisions and both redesign notes. |
| All six screens drawn as images and accurate to the contract | **CONFIRMED 8 Dec 2026** | Owner confirmed all 10 fixes. The Friday 3 PM three-state illustration is owed as a design artifact. |
| Every field, action and state traced to Stage 2 or a recorded decision | **CONFIRMED 8 Dec 2026** | Timeline precedence decided (Stage 2 global API order); the Timeline grouping redraw is owed. |
| State copy inventory complete | **MET — CONFIRMED 8 Dec 2026** | 45 Sourced, 58 Decided and 5 Corrected (Day 6) rows, with 0 OPEN rows, plus the Needs-a-date wording alignment. |
| AI ingest gate decision recorded | **MET** | [2 Dec provider gate](ai-ingest-gate-decision-2dec.md) records HOLD and the Build consequences. |
| Owner agreement to the design | **MET 8 Dec 2026** | The owner approved the scored picks from the 6-LLM consultation; all 10 checklist boxes ticked. |
| Resolve copy and Timeline precedence before Build | **MET 8 Dec 2026** | The five copy corrections are applied and confirmed. Timeline precedence decided. |
| Close remaining behavior gaps or explicitly defer them | **DECIDED 8 Dec 2026** | Check-in is in-app only, Back returns to Timeline, Friday 3 PM transitions to be illustrated. |

## Verification

- All six SVGs parsed as XML and declare 390×844 with matching view boxes.
- SHA-256 checks before and after verified byte identity for Paste Inbox, Needs a date and Onboarding SVGs.
- Regenerated and checked the three 390×844 PNGs with librsvg and Cairo. Roboto is specified in the SVGs and unavailable on the render host, which used its local sans-serif fallback.
- Reviewed the SVG and copy diffs against the Stage 2 fixtures and Day 1–2 sources. No new fields, endpoints, screens or sample values.
- The docs-only scaffold has no `package.json` or npm test suite. No npm tests were run. No commit or push was made.

### SHA-256 manifest

Used Day 5's method of sorting regular workspace paths outside `.git` and hashing each file. The before snapshot covered 51 pre-existing files (manifest digest `1d595505a26ca18fa23a5caf7739242ae2e7cb348528dbadac4df962ad5abeb5`). The after snapshot identified exactly nine in-scope edits (three SVGs, their three PNGs, Day 4 copy and the two evidence logs) and two new Day 6 documents. All 42 other pre-existing files matched before and after. Their sorted manifest digest was `824265be26297e9d8a655922b29cb6d74f1485ced97967fff4e888325ee611bf`.

### 8 Dec 2026 sign-off edit

Docs-only edit: recorded the owner's 8 Dec 2026 sign-off in the owner sign-off record, this fix record, the Day 4 copy inventory and the 8 Dec gate status. No SVG, PNG or code changed. No `package.json` or npm test suite exists in the repo, so no tests were run. Committed and pushed as the sign-off commit.
