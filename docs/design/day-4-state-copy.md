# Day 4 · Android state copy

2 Dec 2026 · Stage 2 Design · Interview Command Centre

Each **Sourced** row specifies one string for the stated use. Each **OPEN** row specifies one copy decision and supplies no display text. Reused strings count once per row. Behaviour-only notes carry no copy count. Use literal API messages for the named response conditions only. Transport failures and any contextual UI message need their own decision.

Source references: **D2** = [day-2-layout-decisions.md](day-2-layout-decisions.md); **D1** = [day-1-screen-inventory.md](day-1-screen-inventory.md); **S2** = [stage-2-design.md](../stage-2-design.md).

## Timeline

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Initial list or reminder loading | **Decided** — “Loading…” One label covers the list and reminders; no separate reminder label. | D2, Control and state copy |
| Empty timeline | **Decided** — “No interviews or assessments yet.” | D2, Control and state copy |
| Empty filtered list | **Decided** — “No items match these filters.” | D2, Control and state copy |
| Clear filters | **Decided** — “Clear filters” | D2, Control and state copy |
| Empty-state capture action | **Sourced** — “Paste invite” | D2, Navigation and Timeline |
| List or reminder read returns `INTERNAL_ERROR` | **Sourced** — “An unexpected error occurred.” | S2 §2, Exact error bodies |
| List read failure outside the defined API response | **Decided** — “Could not load items.” | D2, Control and state copy |
| List retry | **Decided** — “Retry” | D2, Control and state copy |
| Reminder read failure outside the defined API response | **Decided** — “Reminders unavailable.” | D2, Control and state copy |
| Reminder retry | **Decided** — “Retry” | D2, Control and state copy |
| List read recovery | **Decided** — No announcement. The refreshed list is the confirmation. | D2, Control and state copy |
| Reminder read recovery | **Decided** — No announcement. Restored reminders appear in the list. | D2, Control and state copy |
| Due reminder after refresh | **Sourced** — “Reminder · Deadline in {duration}” | D2, Control and state copy |

Writes and deletion are handled in Item detail or Paste Inbox. After deletion from Timeline, refresh the list and preserve its filters. Omit empty groups and countdowns for undated rows. (D2, Item detail and missing facts; Navigation and Timeline.)

## Paste Inbox

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Submission loading | **Decided** — “Saving…” | D2, Control and state copy |
| Blank entry | **Sourced** — “Raw invite” | D2, Control and state copy |
| Unset channel | **Sourced** — “Channel (optional)” | D2, Control and state copy |
| Input rejected as `INVALID_INPUT` | **Sourced** — “Request input is invalid.” | S2 §2, Exact error bodies |
| Inline validation | **Corrected (Day 6)** — Blank or whitespace-only text: “Paste the invite text.” Over 20,000 Unicode code points: “Invite must be 20,000 characters or fewer.” NUL: “Invite contains an unsupported character.” Invalid channel: “Choose a channel from the list.” | S2 §2, Validation; D2, Control and state copy |
| Request-size rejection | **Sourced** — “Request body exceeds 256 KiB.” | S2 §2, Exact error bodies |
| Save returns `INTERNAL_ERROR` | **Sourced** — “An unexpected error occurred.” | S2 §2, Exact error bodies |
| Save request fails outside the defined API response | **Decided** — “Could not save the invite.” | D2, Control and state copy |
| Save action after correction | **Sourced** — “Save” | D2, Control and state copy |
| Request retry | **Decided** — “Try again”. Resubmit only when the request failed before it was sent; if the outcome is unknown, check Timeline for the item first instead of resubmitting. | D2, Control and state copy; S2 §2, POST /api/items |
| Save destination helper | **Sourced** — “Saving opens Item detail + prep notes.” | D2, Control and state copy |
| Save success or retry recovery | **Decided** — No announcement. Opening Item detail with the saved item is the confirmation. | S2 §3, Inbox paste; D2, Control and state copy |
| Fictional-only public demo notice, if shown | **Decided** — “Demo only. Paste fictional invites — saved data can be lost.” | S2 §4, SQLite file storage; D2, Control and state copy |

Start with a blank paste and channel. Retain both on failure. The create response opens detail even when extraction finds zero facts. There is no list read, filtered empty state or delete action here. (D2, Control and state copy; S2 §§2–3.)

## Item detail + prep notes

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Loading existing detail | **Decided** — “Loading item…” | D2, Control and state copy |
| Blank prep note | **Sourced** — “Prep note” | D2, Control and state copy |
| Empty fact with no supporting candidate | **Sourced** — “Missing” | S2 §3, Item detail + prep notes |
| Empty fact with unresolved evidence | **Sourced** — “Needs confirmation” | S2 §3, Item detail + prep notes |
| Item 404 on read, save or delete | **Sourced** — “Item not found.” | S2 §2, Exact error bodies |
| Read, save or delete returns `INTERNAL_ERROR` | **Sourced** — “An unexpected error occurred.” | S2 §2, Exact error bodies |
| Save returns `INVALID_INPUT` | **Sourced** — “Request input is invalid.” | S2 §2, Exact error bodies |
| Other read failure | **Decided** — “Could not load this item.” | D2, Control and state copy |
| Read retry | **Decided** — “Retry” for recoverable reads. A 404 has no retry — return to the list. | D2, Control and state copy |
| Other write failure | **Decided** — “Could not save your changes.” | D2, Control and state copy |
| Write retry | **Decided** — “Try again”. Re-send the same save; a repeated PATCH keeps the same values. | D2, Control and state copy |
| Prep-note save action | **Sourced** — “Save prep note” | D2, Control and state copy |
| Fact-edit affordance | **Decided** — Enter: “Edit”. Save: “Save”. Clear: “Clear”. | S2 §3, Item detail + prep notes; D2, Control and state copy |
| Clear status | **Sourced** — “Clear status” | D2, Control and state copy |
| Candidate source helper | **Sourced** — “Confirmed choices use source “user”.” | [item-detail.svg](screens/item-detail.svg), Link candidate helper |
| Candidate confirmation | **Corrected (Day 6)** — Tapping a complete candidate selects and saves it at once. A null-valued candidate is evidence for manual completion (for example, “Friday 3 PM”). Tapping it opens manual completion without saving. | S2 §§3, 5; D1, Item detail + prep notes; D2, Item detail and missing facts |
| Stored link opening | **Decided** — “Open link” | S2 §5, Parser rules; D2, Control and state copy |
| Save success | **Decided** — Yes, one shared announcement: “Saved.” | D2, Control and state copy |
| Delete confirmation title | **Sourced** — “Delete item?” | D2, Item detail and missing facts |
| Delete confirmation body | **Sourced** — “Delete this item, its original paste, evidence, prep note and reminder?” | D2, Item detail and missing facts |
| Dismiss delete confirmation | **Sourced** — “Cancel” | D2, Item detail and missing facts |
| Confirm delete | **Sourced** — “Delete item” | D2, Item detail and missing facts |
| Delete success | **Decided** — No announcement. The refreshed list without the item is the confirmation. | D2, Item detail and missing facts; S2 §2, DELETE (204 with empty body) |
| Other delete failure | **Decided** — “Could not delete this item.” | D2, Item detail and missing facts |
| Delete retry | **Decided** — “Try again”. Retry the delete from Item detail. | D2, Item detail and missing facts |
| Read recovery | **Decided** — No announcement. The restored detail is the confirmation. | D2, Control and state copy |

There is no filtered list. Keep unresolved fields blank. After successful deletion, refresh and return to the originating list with filters preserved, or to Timeline when detail opened after a paste save. Keep detail available on delete failure. (S2 §3; D2, Item detail and missing facts.)

## Needs a date

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Loading missing-facts list | **Decided** — “Loading items…” | D2, Control and state copy |
| Empty / no matches for `view=missing` | **Corrected (Day 6)** — “No items have missing facts.” → owner-approved alignment 8 Dec 2026: “No items need a date or have other missing facts.” | D2, Control and state copy; S2 §§2–3, GET /api/items and Needs a date / missing facts |
| Read returns `INTERNAL_ERROR` | **Sourced** — “An unexpected error occurred.” | S2 §2, Exact error bodies |
| Other read failure | **Decided** — “Could not load items.” | D2, Control and state copy |
| Read retry | **Decided** — “Retry” | D2, Control and state copy |
| Read recovery | **Decided** — No announcement. The refreshed list is the confirmation. | D2, Control and state copy |
| Unresolved time in the Friday 3 PM case | **Sourced** — “Calendar date and time zone required” | D2, Control and state copy |
| Unresolved link after the time is saved | **Sourced** — “Missing link” | S2 §3, Named case; D2, Item detail and missing facts |

The view itself is the missing-facts filter. Save and delete run in Item detail. A row leaves once all required missing facts are resolved or the item is deleted. In the Friday 3 PM case, the link remains blank and flagged after a confirmed date and time zone are supplied. Status stays as recorded. (S2 §3; D2, Item detail and missing facts.)

## Settings

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Status loading | **Decided** — “Checking status…” | D2, Control and state copy |
| Notification Access value | **Decided** — Granted: “Granted”. Missing: “Not granted”. | D2, Settings; Control and state copy |
| Battery optimisation value | **Decided** — “Optimised” when Android reports the app optimised; “Not optimised” when it reports unrestricted. | D2, Settings; Control and state copy |
| Stale listener | **Sourced** — “Unknown” | D2, Settings |
| Observed listener connection or disconnection | **Decided** — Connected: “Connected”. Disconnected: “Disconnected”. | D2, Settings; Control and state copy |
| Status read failure | **Decided** — “Could not load status.” | D2, Control and state copy |
| Status read retry | **Decided** — “Refresh”. Re-reads permissions, listener health and settings. | D1, Settings; D2, Control and state copy |
| Permission or optimisation recovery action | **Sourced** — “Open settings” | D2, Control and state copy |
| System battery shortcut | **Sourced** — “Open system battery settings” | D2, Settings |
| Listener recovery action | **Sourced** — “Reconnect listener” | D2, Settings |
| Silence warning | **Sourced** — “Companion silent since {time}” | D2, Capture thresholds |
| Reconnect progress or failure | **Decided** — Attempt: “Reconnecting…” Failure: “Could not reconnect the listener.” | D2, Settings; Control and state copy |
| Recovery result | **Decided** — Announce only a restored state: “Notification Access granted.” or “Listener connected.” No announcement when a recheck changes nothing, or for catch-up. | D2, Settings; Capture thresholds |
| Empty import audit log | **Decided** — “No imports yet.” | D1, Settings; D2, Control and state copy |
| Audit read failure and retry | **Decided** — “Could not load import history.” Retry: “Retry”. | D1, Settings; D2, Control and state copy |
| Settings save failure | **Decided** — “Could not save this setting.” | D2, Capture thresholds; Control and state copy |
| Settings save retry | **Decided** — “Try again”. Re-apply the same preference change. | D2, Control and state copy |
| Settings save success | **Decided** — No announcement. The updated control shows the saved value. | D2, Control and state copy |
| Export action | **Sourced** — “Export my data” | D2, Settings, Export |
| Export progress | **Decided** — “Exporting…” | D2, Control and state copy |
| Export failure | **Decided** — “Could not export your data.” | D2, Control and state copy |
| Export retry | **Decided** — “Try again”. | D2, Control and state copy |
| Export success | **Decided** — “Export saved.” | D2, Settings, Export; Control and state copy |
| Bulk delete confirmation title | **Sourced** — “Delete all ICC data?” | D2, Settings, Bulk deletion |
| Bulk delete confirmation body | **Sourced** — “This permanently deletes your ICC records, queued data, audit and import records, caches and backups. Downloaded exports remain your responsibility.” | D2, Settings, Bulk deletion |
| Typed confirmation prompt | **Sourced** — “Type DELETE to confirm” | D2, Settings, Bulk deletion |
| Dismiss bulk delete | **Sourced** — “Cancel” | D2, Settings, Bulk deletion |
| Confirm bulk delete | **Sourced** — “Delete my data” | D2, Settings, Bulk deletion |
| Bulk delete progress | **Decided** — “Deleting your data…” | D2, Control and state copy |
| Bulk delete failure | **Decided** — “Could not delete all your data.” | D2, Settings, Bulk deletion; Control and state copy |
| Bulk delete retry | **Decided** — “Try again”. Retry deletion of the records that remain. | D2, Settings, Bulk deletion |
| Bulk delete success | **Corrected (Day 6)** — “Your ICC-managed data was deleted.” | D2, Settings, Bulk deletion |

Leave permission and optimisation values blank until read and timestamps blank until observed. The silence warning requires the documented threshold and uses the last acknowledged heartbeat. Catch-up sweeps still-active notifications and flushes the deduplicated queue. There is no confirmed filtered audit view. (D2, Settings and Capture thresholds; [settings.svg](screens/settings.svg), description.)

## Onboarding

| State or action | Copy or decision | Source |
| --- | --- | --- |
| Disclosure title | **Sourced** — “Before you grant Notification Access” | [onboarding.svg](screens/onboarding.svg), disclosure card |
| Disclosure body | **Sourced** — “ICC checks WhatsApp and Internshala notifications for interview and assessment details on your phone. Only matched company, role, date, time, link and a short excerpt go to the ICC server. Raw notifications and unrelated content stay on your phone.” | [onboarding.svg](screens/onboarding.svg), disclosure card |
| APK installed | **Sourced** — “This step is complete in the app.” | [onboarding.svg](screens/onboarding.svg), Step 1 |
| Restricted-settings shortcut | **Sourced** — “Open App info” | D2, Onboarding |
| Permission shortcut or repeat attempt | **Sourced** — “Open Notification Access” | D2, Onboarding |
| Setup status loading | **Decided** — “Checking setup…” | D2, Control and state copy |
| Missing permission | **Sourced** — “Notification Access is missing.” | D2, Onboarding |
| Manual fallback | **Sourced** — “Continue with manual paste” | D2, Onboarding |
| Setup status read failure | **Decided** — “Could not check setup status.” | D1, Onboarding; D2, Control and state copy |
| Setup status read retry | **Decided** — “Retry”. Re-check permission and listener state. | D1, Onboarding; D2, Control and state copy |
| Setup action failure | **Decided** — “Could not complete this step.” | D1, Onboarding; D2, Control and state copy |
| Setup action retry | **Decided** — Yes. “Try again” re-attempts the shortcut or completion action. | D2, Control and state copy |
| Granted-access completion action | **Sourced** — “Finish setup” | D2, Onboarding |
| Setup completion or recovery announcement | **Decided** — No announcement. Opening Timeline is the confirmation. | D2, Onboarding; Control and state copy |
| Disconnected listener recovery | **Decided** — Explanation: “Listener disconnected. Notifications are not being captured.” Action: “Reconnect listener”. Outcome: “Listener connected.” | D1, Onboarding; D2, Control and state copy |
| Device-specific recovery instructions | **Corrected (Day 6)** — Battery: “Set battery use to Unrestricted.” Autostart: “Turn on Autostart for ICC.” Recents: “If ICC has had a background failure and your device supports it, lock ICC in Recents.” Show each step only where the device supports it, and only after an observed background failure. | D2, Onboarding |

Show the disclosure before requesting access. Granting permission enables setup completion. Missing access leaves the manual fallback available. Before the first observation, leave health values blank. Onboarding has no item list, filter, Stage 2 save endpoint or delete action. (D1 and D2, Onboarding.)

## State presentation

Use Round 2 body text at 14sp for messages and 12sp for captions. Use 14sp semibold for buttons and 12sp semibold for compact trailing actions. Preserve error red for destructive actions and the overdue token pair for overdue timing. Missing and unresolved facts retain their documented neutral or focus treatment. ([redesign-round-2-notes.md](redesign-round-2-notes.md), Light Material 3 palette and Type and spacing.)

## Session evidence

2 Dec 2026 · Stage 2 Design, Day 4 · GPT-6 (Codex). Reviewed the Day 2 copy follow-ups for six Android screens, mapped sourced wording and recorded open decisions. This entry lives in the new deliverable to preserve the existing evidence log under the session's no-edit constraint. The docs-only scaffold has no `package.json` or npm test suite. No npm tests ran.
