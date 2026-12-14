# Stage 3 · Build

14 Dec 2026 · Based on owner sign-off `72ecf6d`

## Run locally

Use Node 24 with built-in SQLite and TypeScript stripping. From the repository root run `npm install`, then `npm run dev`. Open http://127.0.0.1:5173. Vite forwards relative `/api` calls to Express at http://127.0.0.1:3001. Run `npm test` for both suites. Run `npm run build` then `npm start` for the compiled single-origin app on port 3001.

The default database is `backend/icc.db` and starts empty. Set `ICC_DB` to an absolute path to use a different file. For a disposable demo, run `ICC_DB=:memory: SEED_DEMO=1 npm run dev`. The three fictional Stage 2 examples load only at startup into an empty database with that flag. A restart with the flag still set can reseed an emptied database. The app uses the actual clock, so the fictional countdowns will differ from the renders.

Keep personal data on loopback. Anyone who can reach the service can read, export or delete its records. With `RENDER` set, Express binds to all interfaces on `PORT` and the UI shows a fictional-only warning. No deployment was performed.

## Implementation

- React and TypeScript render six screens in a centred 390px column. The Timeline gear, Needs a date pill and Paste invite button follow the approved navigation. Browser history replaces the submitted paste with detail. Back returns to Timeline. Detail opened from Needs a date focuses the first flagged field and returns to the review list.
- Express implements the six [Stage 2 routes](stage-2-design.md) with JSON validation and parameterized SQLite queries. The five STRICT tables store items, verbatim pastes, per-field evidence, prep notes and reminders. Writes maintain related rows transactionally. Foreign keys cascade on deletion. The list excludes raw pastes and notes.
- The deterministic parser recognizes labels, explicit phrases, HTTP(S) links, zoned ISO timestamps and selected English dates with month names. Competing or incomplete dates stay unresolved. Complete choices save on tap. Incomplete choices open the editor. Confirm times in Asia/Kolkata or UTC. Unrecognized wording can need manual entry.
- Timeline headings follow the server's global deadline-first sort, with event time as fallback, ID ties and undated items last. Completed rows collapse in place. Both dates remain visible when expanded. Missing facts include more than dates. Resolving Friday 3 PM leaves the link and status unchanged.
- Reminders are due during the last 24 hours before an eligible deadline. The open app refreshes on load, focus, visibility, mutations and each visible minute. The Timeline check-in appears below nonempty results. Quiet hours default to 23:00–07:00 Asia/Kolkata, except for an interview today in the displayed results. Equal start and end disable quiet hours. Quiet hours apply to check-ins only.
- Added `GET /api/config` for the demo notice, `GET /api/export` for UTF-8 JSON keyed by table and `DELETE /api/data` for bulk deletion. Settings requires typing DELETE. The app clears the database records and this browser's ICC preferences. Other browser profiles and downloaded exports remain separate. ICC maintains no backup, queue or import history.

## Web adaptations and limits

The web stack replaces Android setup with a three-step manual paste guide. Settings describes the unavailable listener. There is no device access, battery control, notification capture, heartbeat, background delivery, AI ingest, account sync or outbound messaging. The check-in is an in-app prompt and makes no claim about device health. First-run completion and quiet hours use browser local storage. The UI requests Roboto with a system fallback. The two outstanding design illustrations were outside this implementation change.

## Verification

Node 24.22.1. The network sandbox blocked registry access. Installation used cached npm archives with a temporary offline resolver, followed by root npm install and clean offline npm ci from the lockfile in a separate directory. The lockfile uses public npm registry URLs. All 14 backend and 3 frontend tests passed. Backend tests inject requests into Express with fresh in-memory SQLite databases. Backend tsc and frontend tsc plus Vite passed, with Lucide client-directive warnings.

A separate jsdom smoke run exercised the production bundle against in-memory Express through onboarding, paste, Back, missing-time completion, note saving and typed bulk deletion. The sandbox blocked listener sockets and Chromium startup, so live proxy operation, visual fidelity and native browser controls remain unverified.
