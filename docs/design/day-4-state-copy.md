# Day 4 · Android state copy

2 Dec 2026 · Stage 2 Design · Interview Command Centre

Each **Sourced** row specifies one string for the stated use. Each **OPEN** row specifies one copy decision and supplies no display text. Reused strings count once per row. Behaviour-only notes carry no copy count. Use literal API messages for the named response conditions only. Transport failures and any contextual UI message need their own decision.

Source references: **D2** = [day-2-layout-decisions.md](day-2-layout-decisions.md); **D1** = [day-1-screen-inventory.md](day-1-screen-inventory.md); **S2** = [stage-2-design.md](../stage-2-design.md).

## Timeline

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Initial list or reminder loading | **OPEN** — Decide progress wording and whether reminder loading needs its own label. | D2, Control and state copy |
| Empty timeline | **OPEN** — Decide the first-use empty message. | D2, Control and state copy |
| Empty filtered list | **OPEN** — Decide the no-match message for active filters. | D2, Control and state copy |
| Clear filters | **OPEN** — Approve the action label. | D2, Control and state copy |
| Empty-state capture action | **Sourced** — “Paste invite” | D2, Navigation and Timeline |
| List or reminder read returns `INTERNAL_ERROR` | **Sourced** — “An unexpected error occurred.” | S2 §2, Exact error bodies |
| List read failure outside the defined API response | **OPEN** — Decide wording for list fetch failure. | D2, Control and state copy |
| List retry | **OPEN** — Approve the list retry label. | D2, Control and state copy |
| Reminder read failure outside the defined API response | **OPEN** — Decide wording that identifies unavailable reminders without claiming there are none. | D2, Control and state copy |
| Reminder retry | **OPEN** — Approve the reminder retry label. | D2, Control and state copy |
| List read recovery | **OPEN** — Decide whether to announce a successful refresh and approve the wording if needed. | D2, Control and state copy |
| Reminder read recovery | **OPEN** — Decide whether to announce restored reminder data and approve wording if needed. | D2, Control and state copy |
| Due reminder after refresh | **Sourced** — “Reminder · Deadline in {duration}” | D2, Control and state copy |

Writes and deletion are handled in Item detail or Paste Inbox. After deletion from Timeline, refresh the list and preserve its filters. Omit empty groups and countdowns for undated rows. (D2, Item detail and missing facts; Navigation and Timeline.)

## Paste Inbox

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Submission loading | **OPEN** — Decide the in-progress label while creating the item. | D2, Control and state copy |
| Blank entry | **Sourced** — “Raw invite” | D2, Control and state copy |
| Unset channel | **Sourced** — “Channel (optional)” | D2, Control and state copy |
| Input rejected as `INVALID_INPUT` | **Sourced** — “Request input is invalid.” | S2 §2, Exact error bodies |
| Inline validation | **OPEN** — Approve field-specific wording for blank or whitespace-only text, excess length or NUL, and any invalid channel selection. | S2 §2, Validation; D2, Control and state copy |
| Request-size rejection | **Sourced** — “Request body exceeds 256 KiB.” | S2 §2, Exact error bodies |
| Save returns `INTERNAL_ERROR` | **Sourced** — “An unexpected error occurred.” | S2 §2, Exact error bodies |
| Save request fails outside the defined API response | **OPEN** — Approve wording for a failed or unconfirmed submission. | D2, Control and state copy |
| Save action after correction | **Sourced** — “Save” | D2, Control and state copy |
| Request retry | **OPEN** — Decide retry wording and when resubmission is safe if the create outcome is unknown. | D2, Control and state copy; S2 §2, POST /api/items |
| Save destination helper | **Sourced** — “Saving opens Item detail + prep notes.” | D2, Control and state copy |
| Save success or retry recovery | **OPEN** — Decide whether opening detail with the returned item needs a separate announcement, then approve its wording if needed. | S2 §3, Inbox paste; D2, Control and state copy |
| Fictional-only public demo notice, if shown | **OPEN** — Approve wording beside the public demo paste box for fictional pastes and disposable storage. | S2 §4, SQLite file storage; D2, Control and state copy |

Start with a blank paste and channel. Retain both on failure. The create response opens detail even when extraction finds zero facts. There is no list read, filtered empty state or delete action here. (D2, Control and state copy; S2 §§2–3.)

## Item detail + prep notes

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Loading existing detail | **OPEN** — Approve loading wording for the item read. | D2, Control and state copy |
| Blank prep note | **Sourced** — “Prep note” | D2, Control and state copy |
| Empty fact with no supporting candidate | **Sourced** — “Missing” | S2 §3, Item detail + prep notes |
| Empty fact with unresolved evidence | **Sourced** — “Needs confirmation” | S2 §3, Item detail + prep notes |
| Item 404 on read, save or delete | **Sourced** — “Item not found.” | S2 §2, Exact error bodies |
| Read, save or delete returns `INTERNAL_ERROR` | **Sourced** — “An unexpected error occurred.” | S2 §2, Exact error bodies |
| Save returns `INVALID_INPUT` | **Sourced** — “Request input is invalid.” | S2 §2, Exact error bodies |
| Other read failure | **OPEN** — Approve wording for detail read failure outside the defined API response. | D2, Control and state copy |
| Read retry | **OPEN** — Approve a retry label for recoverable reads and decide the next action for a 404. | D2, Control and state copy |
| Other write failure | **OPEN** — Approve wording for field and prep-note save failures outside the defined API response. | D2, Control and state copy |
| Write retry | **OPEN** — Decide the retry treatment and label for fact or candidate edits. | D2, Control and state copy |
| Prep-note save action | **Sourced** — “Save prep note” | D2, Control and state copy |
| Fact-edit affordance | **OPEN** — Approve labels for entering, saving and clearing facts where control wording is absent. | S2 §3, Item detail + prep notes; D2, Control and state copy |
| Clear status | **Sourced** — “Clear status” | D2, Control and state copy |
| Candidate source helper | **Sourced** — “Confirmed choices use source “user”.” | [item-detail.svg](screens/item-detail.svg), Link candidate helper |
| Candidate confirmation | **OPEN** — Decide whether candidate selection needs a separate confirmation control and approve any label. | D2, Control and state copy |
| Stored link opening | **OPEN** — Approve the action or accessibility label for opening a validated stored link. | S2 §5, Parser rules; D2, Control and state copy |
| Save success | **OPEN** — Decide whether fact changes and prep-note saves share an announcement and approve the wording. | D2, Control and state copy |
| Delete confirmation title | **Sourced** — “Delete item?” | D2, Item detail and missing facts |
| Delete confirmation body | **Sourced** — “Delete this item, its original paste, evidence, prep note and reminder?” | D2, Item detail and missing facts |
| Dismiss delete confirmation | **Sourced** — “Cancel” | D2, Item detail and missing facts |
| Confirm delete | **Sourced** — “Delete item” | D2, Item detail and missing facts |
| Delete success | **OPEN** — Decide whether to announce successful deletion on the refreshed destination and approve any wording. | D2, Item detail and missing facts; S2 §2, DELETE (204 with empty body) |
| Other delete failure | **OPEN** — Approve wording for deletion failure outside the defined API response. | D2, Item detail and missing facts |
| Delete retry | **OPEN** — Decide the retry action and label with detail still available. | D2, Item detail and missing facts |
| Read recovery | **OPEN** — Decide whether restored detail needs an announcement and approve any wording. | D2, Control and state copy |

There is no filtered list. Keep unresolved fields blank. After successful deletion, refresh and return to the originating list with filters preserved, or to Timeline when detail opened after a paste save. Keep detail available on delete failure. (S2 §3; D2, Item detail and missing facts.)

## Needs a date

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Loading missing-facts list | **OPEN** — Approve progress wording for the filtered read. | D2, Control and state copy |
| Empty / no matches for `view=missing` | **OPEN** — Approve copy for no items with flagged facts, including after the last matching row leaves. | D2, Control and state copy; S2 §2, GET /api/items |
| Read returns `INTERNAL_ERROR` | **Sourced** — “An unexpected error occurred.” | S2 §2, Exact error bodies |
| Other read failure | **OPEN** — Approve wording for a failed missing-facts read. | D2, Control and state copy |
| Read retry | **OPEN** — Approve the retry label. | D2, Control and state copy |
| Read recovery | **OPEN** — Decide whether a successful refresh needs an announcement and approve any wording. | D2, Control and state copy |
| Unresolved time in the Friday 3 PM case | **Sourced** — “Calendar date and time zone required” | D2, Control and state copy |
| Unresolved link after the time is saved | **Sourced** — “Missing link” | S2 §3, Named case; D2, Item detail and missing facts |

The view itself is the missing-facts filter. Save and delete run in Item detail. A row leaves once all required missing facts are resolved or the item is deleted. In the Friday 3 PM case, the link remains blank and flagged after a confirmed date and time zone are supplied. Status stays as recorded. (S2 §3; D2, Item detail and missing facts.)

## Settings

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Status loading | **OPEN** — Decide the initial health-read progress label. | D2, Control and state copy |
| Notification Access value | **OPEN** — Approve the Settings row values for granted and missing access. | D2, Settings; Control and state copy |
| Battery optimisation value | **OPEN** — Approve the values for Android-reported optimisation states. | D2, Settings; Control and state copy |
| Stale listener | **Sourced** — “Unknown” | D2, Settings |
| Observed listener connection or disconnection | **OPEN** — Approve both live listener value labels. | D2, Settings; Control and state copy |
| Status read failure | **OPEN** — Approve failure wording for reading permissions, listener health and settings. | D2, Control and state copy |
| Status read retry | **OPEN** — Decide the refresh action and label after a failed status read. | D1, Settings; D2, Control and state copy |
| Permission or optimisation recovery action | **Sourced** — “Open settings” | D2, Control and state copy |
| System battery shortcut | **Sourced** — “Open system battery settings” | D2, Settings |
| Listener recovery action | **Sourced** — “Reconnect listener” | D2, Settings |
| Silence warning | **Sourced** — “Companion silent since {time}” | D2, Capture thresholds |
| Reconnect progress or failure | **OPEN** — Approve wording for the connection attempt and its failure. | D2, Settings; Control and state copy |
| Recovery result | **OPEN** — Decide which observations warrant an announcement after permission recheck, reconnect or catch-up, and approve the wording. | D2, Settings; Capture thresholds |
| Empty import audit log | **OPEN** — Approve wording when there are no audit records. | D1, Settings; D2, Control and state copy |
| Audit read failure and retry | **OPEN** — Approve the audit unavailable message and retry label. | D1, Settings; D2, Control and state copy |
| Settings save failure | **OPEN** — Approve wording when a writable preference fails to persist. | D2, Capture thresholds; Control and state copy |
| Settings save retry | **OPEN** — Decide the retry affordance and label for preference changes. | D2, Control and state copy |
| Settings save success | **OPEN** — Decide whether a saved preference needs a separate announcement and approve any wording. | D2, Control and state copy |
| Export action | **Sourced** — “Export my data” | D2, Settings, Export |
| Export progress | **OPEN** — Approve an export-in-progress label. | D2, Control and state copy |
| Export failure | **OPEN** — Approve wording when a usable export cannot be produced. | D2, Control and state copy |
| Export retry | **OPEN** — Decide the retry affordance and label. | D2, Control and state copy |
| Export success | **OPEN** — Approve the result announcement for a completed export. | D2, Settings, Export; Control and state copy |
| Bulk delete confirmation title | **Sourced** — “Delete all ICC data?” | D2, Settings, Bulk deletion |
| Bulk delete confirmation body | **Sourced** — “This permanently deletes your ICC records, queued data, audit and import records, caches and backups. Downloaded exports remain your responsibility.” | D2, Settings, Bulk deletion |
| Typed confirmation prompt | **Sourced** — “Type DELETE to confirm” | D2, Settings, Bulk deletion |
| Dismiss bulk delete | **Sourced** — “Cancel” | D2, Settings, Bulk deletion |
| Confirm bulk delete | **Sourced** — “Delete my data” | D2, Settings, Bulk deletion |
| Bulk delete progress | **OPEN** — Approve wording while removal is in progress. | D2, Control and state copy |
| Bulk delete failure | **OPEN** — Approve wording for failed or incomplete removal. | D2, Settings, Bulk deletion; Control and state copy |
| Bulk delete retry | **OPEN** — Decide the recovery action and label after failed or incomplete deletion. | D2, Settings, Bulk deletion |
| Bulk delete success | **OPEN** — Approve wording for confirmed completion across the documented scope. | D2, Settings, Bulk deletion |

Leave permission and optimisation values blank until read and timestamps blank until observed. The silence warning requires the documented threshold and uses the last acknowledged heartbeat. Catch-up sweeps still-active notifications and flushes the deduplicated queue. There is no confirmed filtered audit view. (D2, Settings and Capture thresholds; [settings.svg](screens/settings.svg), description.)

## Onboarding

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Disclosure title | **Sourced** — “Before you grant Notification Access” | [onboarding.svg](screens/onboarding.svg), disclosure card |
| Disclosure body | **Sourced** — “ICC checks WhatsApp and Internshala notifications for interview and assessment details on your phone. Only matched company, role, date, time, link and a short excerpt go to the ICC server. Raw notifications and unrelated content stay on your phone.” | [onboarding.svg](screens/onboarding.svg), disclosure card |
| APK installed | **Sourced** — “This step is complete in the app.” | [onboarding.svg](screens/onboarding.svg), Step 1 |
| Restricted-settings shortcut | **Sourced** — “Open App info” | D2, Onboarding |
| Permission shortcut or repeat attempt | **Sourced** — “Open Notification Access” | D2, Onboarding |
| Setup status loading | **OPEN** — Approve progress wording while checking permission or listener state. | D2, Control and state copy |
| Missing permission | **Sourced** — “Notification Access is missing.” | D2, Onboarding |
| Manual fallback | **Sourced** — “Continue with manual paste” | D2, Onboarding |
| Setup status read failure | **OPEN** — Approve wording when permission or listener state cannot be read. | D1, Onboarding; D2, Control and state copy |
| Setup status read retry | **OPEN** — Decide the retry affordance and label if the return-from-settings check fails. | D1, Onboarding; D2, Control and state copy |
| Setup action failure | **OPEN** — Approve wording when a setup shortcut or completion action fails. | D1, Onboarding; D2, Control and state copy |
| Setup action retry | **OPEN** — Decide whether a failed setup action needs a separate retry control and approve any label. | D2, Control and state copy |
| Granted-access completion action | **Sourced** — “Finish setup” | D2, Onboarding |
| Setup completion or recovery announcement | **OPEN** — Decide whether entry to Timeline after setup needs an announcement and approve any wording. | D2, Onboarding; Control and state copy |
| Disconnected listener recovery | **OPEN** — Approve the explanation, in-flow action and outcome wording after verified disconnection. | D1, Onboarding; D2, Control and state copy |
| Device-specific recovery instructions | **OPEN** — Approve per-device steps for battery Unrestricted, Autostart and locking in Recents after an observed background failure, where supported. | D2, Onboarding |

Show the disclosure before requesting access. Granting permission enables setup completion. Missing access leaves the manual fallback available. Before the first observation, leave health values blank. Onboarding has no item list, filter, Stage 2 save endpoint or delete action. (D1 and D2, Onboarding.)

## State presentation

Use Round 2 body text at 14sp for messages and 12sp for captions. Use 14sp semibold for buttons and 12sp semibold for compact trailing actions. Preserve error red for destructive actions and the overdue token pair for overdue timing. Missing and unresolved facts retain their documented neutral or focus treatment. ([redesign-round-2-notes.md](redesign-round-2-notes.md), Light Material 3 palette and Type and spacing.)

## Session evidence

2 Dec 2026 · Stage 2 Design, Day 4 · GPT-6 (Codex). Reviewed the Day 2 copy follow-ups for six Android screens, mapped sourced wording and recorded open decisions. This entry lives in the new deliverable to preserve the existing evidence log under the session's no-edit constraint. The docs-only scaffold has no `package.json` or npm test suite. No npm tests ran.
