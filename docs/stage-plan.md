# Stage Plan — Interview Command Centre

Build with Codex 1-Month Challenge, 29 Nov – 29 Dec 2026. One stage at a time;
no stage starts until the previous one's output is written to `docs/`.

Schedule set by the owner 30 Nov 2026: Design 1–6 Dec, Build 7–17 Dec,
Test 17–22 Dec, Review 22–24 Dec, Deploy + testing 24–28 Dec, Submit
28 Dec if possible (deadline 29 Dec).

| # | Stage | Dates | Delivers |
|---|-------|-------|----------|
| 1 | Understand | 29 Nov | Problem, users, user stories, scope in/out, risks, success criteria (`docs/stage-1-understand.md`) |
| 2 | Design | 1–6 Dec | Android app design: whole layout, structure, flow — screens as images, accurate. Built on the repo's Stage 2 design (`docs/stage-2-design.md`, commit b0a16ae: 5 tables, 6 endpoints, 24h reminders) — that design is the starting point, refined into the full layout. |
| 3 | Build | 7–17 Dec | Whole app made: native Compose screens on the fresh Codex-built backend (backend live first, then shell + Timeline, then remaining screens, notification reading, AI ingest). 18 Dec is buffer if build slips a day. |
| 4 | Test | 17–22 Dec | Test suite (unit + flow), real invites run through the parser, fixes |
| 5 | Review | 22–24 Dec | Code review pass, security check (no secrets, no invented data), docs |
| 6 | Deploy | 24–28 Dec | Live backend, APK via GitHub Releases, live trial on the owner's phone, fixes |
| 7 | Operate | 24–28 Dec | Folded into Deploy: real use on his phone during the deploy window; issues logged and fixed |
| 8 | Automate | 28 Dec | Evidence pack assembled, submission checklist, repo + APK + AGENTS.md verified, SUBMIT 28 Dec if possible (deadline 29 Dec) |

Each stage is done in OpenAI Codex and logged in `docs/evidence/evidence-log.md`
(date, stage, model, prompt summary, outcome). The log plus the stage docs are
the Codex Evidence Pack for the challenge submission. Owner order 30 Nov: record
ALL of it — every chat and how the work is done with Codex — for the submission.
The owner is present day to day to assist and check progress; progress is
reported to him daily.

Submission checklist (submit 28 Dec if possible, deadline 29 Dec 2026):
- [ ] Public GitHub repo with commit history
- [ ] AGENTS.md in the repo
- [ ] Codex Evidence Pack (stage docs + evidence log)
- [ ] Live URL or runnable release
