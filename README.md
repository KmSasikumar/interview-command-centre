# Interview Command Centre

One timeline for every interview and assessment — built for Indian freshers
juggling Gmail, LinkedIn, Indeed, Internshala and WhatsApp.

## The problem

An interview invite can arrive anywhere: a Gmail thread, a LinkedIn message, an
Indeed Message Center note, an Internshala chat, a WhatsApp message. When it
lives in five places, things get missed. A real example: a remote interview was
agreed for a Friday 3 PM, but no confirmation and no meeting link ever arrived,
and the interview simply did not happen. No single tool watches all five
channels, and none of them is built for an Indian fresher's hunt.

## What it does (v1)

- **Inbox:** paste an invite from any channel (Gmail, LinkedIn, Indeed,
  Internshala, WhatsApp). The app extracts company, role, date/time, link and
  type (interview / assessment / screening).
- **Timeline:** one chronological list of everything live, with deadlines and a
  countdown to each one.
- **Status:** Applied → Invite → Scheduled → Done → Offer / Rejected, per item.
- **Prep notes:** a short note per interview, kept with the item.
- **Reminders:** deadline alerts so nothing silently expires.

Explicitly out of scope for v1: auto-applying, resume tailoring, and automatic
Gmail/LinkedIn sync (manual paste first; account sync only if time permits).
The app never invents a company, role, date or link — every fact comes from
the invite itself.

## Stack

- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express + TypeScript
- Storage: SQLite (file-based, no server to manage)
- Deploy: Render free tier (live URL)

## The challenge

Built for the **GeeksforGeeks × OpenAI Build with Codex 1-Month Challenge**
(29 Nov – 29 Dec 2026). Every stage runs in OpenAI Codex, and every Codex
session is logged in `docs/evidence/evidence-log.md` with its stage, model
and outcome — that log is the Codex Evidence Pack for submission.

## Lifecycle stages

1. Understand · 2. Design · 3. Build · 4. Test · 5. Review · 6. Deploy ·
   7. Operate · 8. Automate. See `docs/stage-plan.md`.

## Status

Stage 1 (Understand) in progress. Repo: https://github.com/KmSasikumar/interview-command-centre
