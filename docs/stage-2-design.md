# Stage 2 · Design

30 Nov – 1 Dec 2026 · Interview Command Centre

V1 takes manual pastes from Gmail, LinkedIn, Indeed, Internshala and WhatsApp. It tracks interviews, assessments and screenings in one timeline with prep notes and in-app deadline reminders. Automatic account sync, auto-applying, résumé tailoring and sending messages are out of scope.

## 1. SQLite data model

All columns are `NOT NULL` unless marked nullable. Use SQLite `STRICT` tables, enable foreign keys on every connection and use parameterized queries. Instants are fixed-width UTC ISO strings (`YYYY-MM-DDTHH:mm:ss.sssZ`), so text sorting matches time order. The application validates calendar dates before writing. There are no defaults on tracked facts.

| Table | Columns and constraints |
| --- | --- |
| `items` | `id INTEGER PRIMARY KEY`, `created_at TEXT`, `updated_at TEXT`, `company TEXT nullable` and `role TEXT nullable` (1–200 characters each when present), `event_at TEXT nullable`, `deadline_at TEXT nullable`, `link TEXT nullable` (1–2,048 characters when present), `status TEXT nullable`, `channel TEXT nullable`, `type TEXT nullable`. Use a `CHECK IN` for each enum below. |
| `raw_pastes` | `item_id INTEGER PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE`, `raw_text TEXT` (1–20,000 characters), `created_at TEXT`. Exactly one immutable raw paste per item, created in the same transaction. Store the submitted string as received after JSON decoding, including whitespace and line endings. |
| `item_field_evidence` | `item_id INTEGER REFERENCES items(id) ON DELETE CASCADE`, `field TEXT` (one of the eight nullable item fields), `source TEXT nullable` (either `parser` or `user`), `uncertain INTEGER CHECK (uncertain IN (0,1))`, `candidates_json TEXT` (JSON array), `PRIMARY KEY (item_id, field)`, `CHECK (source IS NULL OR uncertain = 0)`. Create one row per tracked field. The API reads the source, flag and candidate array from these rows. |
| `prep_notes` | `item_id INTEGER PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE`, `body TEXT` (1–2,000 characters), `created_at TEXT`, `updated_at TEXT`. At most one note per item. No row means the note is blank. |
| `reminders` | `item_id INTEGER PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE`, `remind_at TEXT`, `created_at TEXT`. At most one reminder per item. The item owns the deadline. |

| Enum | Stored values |
| --- | --- |
| Status | `applied`, `invite`, `scheduled`, `done`, `offer`, `rejected` |
| Channel | `gmail`, `linkedin`, `indeed`, `internshala`, `whatsapp` |
| Type | `interview`, `assessment`, `screening` |

The status selector presents Applied → Invite → Scheduled → Done → Offer / Rejected. The user can correct, skip or clear a status. Saving an item, choosing a date, or passing a deadline never changes its status automatically.

Index the timeline with `items((COALESCE(deadline_at, event_at) IS NULL), COALESCE(deadline_at, event_at), id)`, the filters with separate indexes on `items(status)`, `items(channel)` and `items(type)`, and reminders with `reminders(remind_at, item_id)`. Primary keys cover the per-item joins. Create and patch maintain the item, evidence, note and reminder invariants in a transaction. A delete cascades to all associated records, including the raw paste.

Store only the paste, tracked fields, evidence, prep note and deadline-derived reminder. Raw text may itself contain private details. Treat it as plain text and keep it out of logs, list responses and submission evidence. The app adds no account credentials, mailboxes, attachments, contact profiles, outreach records, countdown snapshots or notification delivery history.

## 2. REST API

V1 is a single-user local app with no authentication. Bind the local server to loopback. The public Render deployment uses fictional demo data ([deployment decision](#sqlite-file-storage)).

All responses use JSON except a successful delete. Request bodies for POST and PATCH use `application/json`. Wire field names use camelCase.

| Method and path | Request | Success |
| --- | --- | --- |
| `POST /api/items` | `{rawText: string, channel?: Channel \| null}`. A selected channel is user-supplied. | `201 Created`, `Location: /api/items/{id}`, body `{item: ItemDetail}`. Missing or ambiguous facts still result in a saved item. |
| `GET /api/items` | No body. Optional query parameters `status`, `channel`, `type` each take one corresponding enum value, plus `view=all\|missing` (default `all`). | `200 OK`, `{items: ItemSummary[]}`. Combine filters with AND. `missing` matches any item with at least one missing field as defined below. |
| `GET /api/items/:id` | No body. | `200 OK`, `{item: ItemDetail}`. |
| `PATCH /api/items/:id` | Partial object with any of `company`, `role`, `eventAt`, `deadlineAt`, `link`, `status`, `channel`, `type`, `prepNote`. Each accepts its defined value or `null`. | `200 OK`, `{item: ItemDetail}`. Omitted keys keep their values. A submitted non-null fact is user-supplied, including a candidate selected in the UI. A null clears that field or removes the note. |
| `DELETE /api/items/:id` | No body. | `204 No Content`, empty body. |
| `GET /api/reminders` | No body or query. | `200 OK`, `{reminders: Reminder[]}`. Return pending and currently due reminders while their deadline is in the future, ordered by `remindAt`, then `itemId`. |

**Response shapes**

- `ItemSummary` has `id: number`, `createdAt: string`, `updatedAt: string`, the eight nullable facts, `timelineAt: string | null`, `missingFields: string[]`, and `evidence` keyed by each of the eight facts. The fact values are strings, with `status`, `channel` and `type` restricted to their enums and `eventAt` and `deadlineAt` in UTC ISO format.
- `ItemDetail` contains all summary fields plus `rawText: string` and `prepNote: string | null`.
- Each `evidence[field]` is `{source: "parser" | "user" | null, uncertain: boolean, candidates: Candidate[]}`. A `Candidate` is `{text: string, value: string | null}`. Its text is a verbatim excerpt from the paste. Its value is an allowed field value when normalization is unambiguous, or null when the excerpt needs more information. Candidates are returned in paste order.
- `Reminder` is `{itemId: number, remindAt: string, deadlineAt: string, due: boolean}`. The server captures its current time once per list request. `due` is true when `remindAt <= now < deadlineAt`.

Set `timelineAt = deadlineAt ?? eventAt`. Sort dated items ascending by `timelineAt`, followed by undated items, breaking ties by `id ASC`. Both times remain visible and labelled when both exist. `missingFields` contains any null `company`, `role`, `link`, `status`, `channel` or `type`. It also contains `deadlineAt` if the item is an assessment with no deadline, and `eventAt` if the item has neither date and its type is interview, screening or unknown. A candidate ambiguity for either date also adds that field to `missingFields`. An absent optional date otherwise stays blank without a missing-fact flag.

**Validation**

- Bodies must be JSON objects with only the keys defined by the endpoint. PATCH requires at least one key. Measure text lengths in Unicode code points and reject NUL. The parser may use a working copy, but `rawText` must contain 1–20,000 characters and at least one non-whitespace character without any trim or newline conversion before storage. Trim editable company, role, link and prep note inputs, then enforce the column limits. Use null to clear a value.
- Date edits must be real calendar instants in the exact UTC ISO format above. Links must parse as absolute HTTP or HTTPS URLs with a hostname and without embedded username or password. Preserve the supplied URL text after trimming. Never fetch a link during validation. IDs must be positive decimal safe integers. Reject unknown or repeated query parameters, invalid enum tokens, and bodies on GET or DELETE.
- Limit request bodies to 256 KiB. Validate the entire request before writing. Empty collections return arrays, and absence of an item at a valid ID returns 404. A successful write refreshes `updatedAt`. A user edit or clear sets that field's `uncertain` to false and retains its original candidate excerpts for reference. A clear sets its source to null.

**Exact error bodies**

Every API error has the shape `{"error":{"code":"…","message":"…","field":null}}`. For `INVALID_INPUT`, use the invalid key (or `"id"`) for `field`, and use null for body-wide errors such as an empty patch or a body where none is accepted. If several fields fail, report the first in alphabetical key order.

| HTTP | `code` | `message` | `field` |
| --- | --- | --- | --- |
| 400 | `INVALID_JSON` | `Request body is not valid JSON.` | null |
| 400 | `INVALID_INPUT` | `Request input is invalid.` | Invalid key or null |
| 404 | `ITEM_NOT_FOUND` | `Item not found.` | null |
| 404 | `ROUTE_NOT_FOUND` | `API route not found.` | null |
| 413 | `PAYLOAD_TOO_LARGE` | `Request body exceeds 256 KiB.` | null |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | `Use application/json.` | null |
| 500 | `INTERNAL_ERROR` | `An unexpected error occurred.` | null |

For matched routes, check the body size limit, media type when required, JSON syntax, input validity, then item existence. Return the generic 500 body on unexpected failures without echoing request data. Unknown API method/path combinations use the JSON route error.

## 3. Screens

| Screen | Purpose and contents | User actions | Missing facts |
| --- | --- | --- | --- |
| Inbox paste | A textarea for the raw invite and an optional five-channel selector. After saving, open the item detail with the extracted facts and their evidence. | Paste, select a channel if known, save. On failure keep the typed paste available for correction. | Keep the selector blank until chosen. Successful capture can have zero extracted facts. The resulting detail flags missing fields and shows any candidates. |
| Timeline | One list in API order with labelled event times and deadlines, countdowns, status and in-app reminders. An undated section follows dated rows. | Filter by channel, status or type, open an item or open the missing-facts view. | Keep empty facts blank with visible labels such as “Missing link.” Undated items show no countdown. |
| Item detail + prep notes | Show fields, source labels, candidate excerpts, original paste and a short editable prep note. | Confirm a candidate, enter a fact supplied by the user, clear a field, update status, save a note or delete the item. A date candidate with a null value needs manual completion. | Leave the field blank. Mark it “Needs confirmation” when uncertain and “Missing” when no candidate supports it. Keep the note blank until entered. |
| Needs a date / missing facts | Show the same item rows filtered to `view=missing`, with the fields that need attention. | Open an item at the missing field to review its paste or enter a confirmed fact. | Show blank values beside their flags. The row leaves this view once all its required missing facts are resolved. |

**Named case — Friday 3 PM, no confirmation or link.** For a paste containing only the agreed weekday and time, preserve “Friday 3 PM” as evidence for `eventAt`, with a null candidate value. Keep the event time blank until the user supplies the calendar date and time zone. Keep the meeting link blank with a “Missing link” flag, even after the user resolves the time. Saving the time does not mark the interview Scheduled or imply a confirmation arrived. The row stays in the missing-facts view while the link is missing.

## 4. Technology decisions

### SQLite file storage

Use a local SQLite file outside tracked paths. It fits one user's writes, keeps setup to one file and lets an item and its related records commit together. The unauthenticated Render free instance is a shared, disposable demo for fictional pastes. Show this limitation beside its paste box. Its SQLite file can be lost on spin-down, restart or redeploy, so the owner's live records stay in the local instance. [Render free web service limits](https://render.com/docs/free#free-web-services)

### Dev and Render serving

In development, Vite serves the React app and proxies relative `/api` requests to the local Express server. On Render, build both TypeScript workspaces and run a single Express web service bound to `0.0.0.0` on Render's `PORT`. Express handles `/api` first, serves the Vite build directory, and serves the SPA entry point for client-side routes outside `/api`. The frontend uses relative API URLs in both environments.

### Deadlines and countdowns

Store event times and deadlines as UTC ISO instants and display them in `Asia/Kolkata`. User date entry explicitly displays the time zone for confirmation before converting to UTC. Compare each known instant with the current time on render and refresh at least once per minute. Show positive remaining time rounded up to the minute, then “Time reached” for events or “Deadline reached” for deadlines at zero or below. A past instant never implies an outcome. Dates without a confirmed instant have no countdown.

### In-app reminders

Use one reminder per future deadline, with a fixed 24-hour lead time. Derive `remindAt = deadlineAt - 24 hours`. If a deadline is saved within that window, the reminder is immediately due. Create or recompute the row transactionally on create or patch when the deadline is in the future and status is outside `done`, `offer` and `rejected`. Remove the row on clearing the deadline or entering one of those statuses. Expired rows are excluded by the list endpoint. The open app fetches reminders on load, focus, after item mutations and once per minute while visible. Display a due reminder while the deadline is still ahead. There is no email, SMS, browser push or background delivery when the app is closed.

### Stage 4 testing

Pin parser outcomes using unit tests with isolated fixtures, covering the five channels, the examples below, ambiguity, invalid dates and exact raw-text preservation. Exercise API and UI flows with a temporary SQLite file per suite, using a copied fixture database where pre-existing state is needed. Fix the clock in tests for order, countdowns, and the reminder boundary. Run real invite samples only in isolated local scratch data and keep them out of fixtures, logs and evidence. Never point tests at the real data file. Smoke-test Render with fictional invites.

## 5. Parser rules and worked examples

Use deterministic rules on the pasted text. Extract values from explicit labels or unambiguous phrases that describe this item. Use the optional channel picker for user attribution. The parser may take a channel from a clear channel label in the paste. It may map explicit item status language to the matching enum when it plainly refers to the current item. A request to schedule, a sender domain, a subject keyword alone, the paste timestamp and the device time zone cannot establish a fact.

- Store a single clear value with source `parser` and `uncertain: false`. Keep its source excerpt. Trim surrounding whitespace or normalize a supported date without changing the meaning. For a user-confirmed choice or edit, store source `user` and `uncertain: false`. For a field with no evidence, store null with null source, `uncertain: false` and an empty candidate array.
- Classify temporal excerpts as an event time or a deadline only when the wording supports that distinction. A clear start and a clear submission deadline can coexist. An excerpt with ambiguous purpose is shown under both date fields as an uncertain candidate with null value until the user supplies the relevant field. Require a valid calendar date with year, clock time and explicit unambiguous time zone. Stage 3 can start with ISO timestamps with `Z` or numeric offsets, plus spelled-out dates with explicit UTC, numeric offset or `Asia/Kolkata`. “Friday at 3”, a date without a time or time zone, and ambiguous abbreviations stay unresolved. Never use the current date or the display time zone to complete a paste.
- If more than one distinct date candidate competes for a field, or if more than one distinct valid link appears in the paste, leave that field null with null source and `uncertain: true`. Present every candidate so the user can choose. Collapse identical non-null normalized values while keeping the first excerpt. Keep distinct unresolved excerpts. Give complete candidates a selectable value and keep incomplete candidates as excerpts for manual entry. A single unsupported or ambiguous excerpt also remains null with `uncertain: true`. Do not follow links or fill gaps from outside the paste.
- Preserve the original paste verbatim. Render it and its excerpts as plain text. Offer a clickable link only for a validated stored HTTP(S) URL.

The companies and dates below are fictional. No channel is selected for these examples. All populated facts in the table have source `parser`.

| Type | Pasted input | Extracted fields | Missing fields and evidence |
| --- | --- | --- | --- |
| Interview | “Company: Violet Lantern Works. Role: QA Intern. Interview starts at 2031-04-18T15:00:00+05:30.” | `company` Violet Lantern Works, `role` QA Intern, `type` interview, `eventAt` `2031-04-18T09:30:00.000Z`. | `link`, `channel`, `status` and `deadlineAt` are null. No reminder. |
| Assessment | “Channel: Indeed. Company: Paper Comet Labs. Assessment submission deadline: 2031-05-20T18:00:00+05:30. Links: https://alpha.example/assessment and https://beta.example/assessment.” | `channel` indeed, `company` Paper Comet Labs, `type` assessment, `deadlineAt` `2031-05-20T12:30:00.000Z`. | `role`, `eventAt`, `status` and `link` are null. The link is uncertain with two selectable URL candidates. |
| Screening | “Company: Indigo Teacup Studio. Role: Support Intern. Screening options: 2031-06-10T10:00:00+05:30 or 11 June 2031 at 10 AM.” | `company` Indigo Teacup Studio, `role` Support Intern, `type` screening. | `channel`, `status`, `link`, `deadlineAt` and `eventAt` are null. The event is uncertain. The first candidate normalizes to `2031-06-10T04:30:00.000Z`. The second candidate has a null value because it lacks a time zone. |
