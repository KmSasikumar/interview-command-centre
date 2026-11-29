# AGENTS.md — Interview Command Centre

Instructions for any agent (human or Codex) working in this repo. This file is
part of the challenge submission.

## Project rules

1. **Read before you touch.** Start read-only; understand the module first.
2. **Pin today's behaviour with tests before you change it.**
3. **Change only the module(s) your ticket is about.**
4. **Make the smallest fix that works.**
5. **Never run tests against the real data file.** Use a copy.
6. **Review the change before you open a pull request.**
7. **Never invent a fact.** Company, role, date, link, status — every value
   comes from the invite or the user, never from a guess. A missing value stays
   missing; it is never filled in.
8. **Truthful scope only.** This app tracks interviews and assessments. It does
   not apply to jobs, does not tailor resumes, and does not send messages on
   the user's behalf.
9. **No secrets in the repo.** No API keys, tokens or passwords in code, docs
   or commits. `.env` stays local and gitignored.
10. **Keep the evidence pack current.** Every Codex session is logged in
    `docs/evidence/evidence-log.md` with date, stage, model, prompt summary
    and outcome — before moving to the next stage.

## How to run

- `npm install` (root installs both workspaces)
- `npm run dev` — frontend (Vite) + backend (Express) together
- `npm test` — full test suite (must pass before any commit)

## Layout

- `frontend/` — React + Vite + TypeScript
- `backend/` — Node + Express + TypeScript, SQLite storage
- `docs/` — stage plan, stage outputs, evidence log

## Commit rules

- One logical change per commit, message in the form `stage-N: what changed`.
- Never commit `node_modules/`, `dist/`, `.env`, or any `*.db` file.
