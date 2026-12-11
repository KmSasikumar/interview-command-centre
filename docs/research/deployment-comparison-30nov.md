# Deployment Comparison — Gemini vs ChatGPT — 30 Nov 2026

Sources: `deployment-gemini-30nov.md` (Gemini Neon, ~15:17 IST) and
`deployment-chatgpt-30nov.md` (ChatGPT Deep Research, GPT-5.2, 4 min, 221
searches, 43 citations, ~15:30 IST). Same prompt, same day.

## Where they agree

- **SQLite on Render Free is wiped** on every spin-down, redeploy and restart.
  Both call it unsuitable even for a demo whose data must survive.
- **Turso is the best database fit** — SQLite-compatible, free 5 GB / 500M
  reads / 10M writes per month, no sleeping, low migration effort.
  Neon and Supabase (Postgres) are medium-to-high migration effort; better
  after the hackathon, not during the build.
- **Play Store production is impossible before the 29 Dec submission** —
  12 testers for 14 days on new personal accounts, plus review time.
  Ship the companion as a **signed APK via GitHub Releases**.
- **Android 13+ Restricted Settings friction** for sideloaded APKs — needs an
  in-app onboarding screen.
- **minSdk API 26 / Android 8.0** is the pragmatic baseline; target API 34/35
  (Gemini) — ChatGPT notes new Play submissions must target **API 36 /
  Android 16 since 31 Aug 2026**.
- **Render Free**: 750 hrs/mo, 512 MB, 0.1 CPU, spins down after 15 min idle,
  ~1 min cold start. Starter is $7/mo always-on.
- **Per-install secret / API token** for the companion, never an anonymous
  public ingest endpoint; parse on-device, send structured fields only.

## Where they disagree

| Question | Gemini | ChatGPT |
|---|---|---|
| Backend host | Render Free | **Fly.io Free or Railway**; Render Free only as the no-card fallback |
| Frontend host | Vercel Hobby | **Cloudflare Pages Free** (unlimited static requests, 500 builds/mo) |
| Node version | 20/22 LTS | **Pin Node 24.x** (Render now defaults to 24.22.1) |
| Free-tier user count | "10–50 concurrent demo users" (opinion) | **Refuses to state one** — no provider publishes a user count; capacity must be measured after instrumentation |
| $25 Play fee | UNCERTAIN (not re-verified) | **VERIFIED** ($25 one-time, plus identity/payment verification) |
| Zero-migration SQLite | Not covered | **Railway persistent volume** (0.5 GB free) or **Fly volume** ($0.15/GB-mo) — point the .db path at the volume, near-zero code change |

## What only one of them found

- **ChatGPT only**: Fly.io launched a **new Free plan 23 Nov 2026** ($5/mo
  usage, card required) — but it auto-becomes pay-as-you-go after the $5 is
  exceeded, so it is riskier than it looks. Railway Free is $1/mo credit and
  sleeps after 5–10 min. Android developer-verification program: limited
  distribution free for up to 20 devices, full distribution $25 one-time
  (separate from Play listing). DPDP: freshers can include under-18 users —
  simplest early policy is an **18+ gate** or a child-consent workflow.
  Repository abstraction (InterviewRepository etc.) so the DB can be swapped
  without touching routes. Warm the API manually before judging; do not use
  artificial keep-alive traffic.
- **Gemini only**: Netlify free is a 300-credit/mo hard cap. Railway free is
  $1/mo credit only. Vercel Hobby 1M invocations/mo.

## Verdict

The **₹0 no-card path both agree on**: frontend on Vercel or Cloudflare
Pages + Render Free backend + Turso database + APK via GitHub Releases,
with a 90-second timeout and retry on the companion for Render cold starts.

If a card is acceptable, ChatGPT's pick is better for the demo: Fly.io or
Railway backend (no 15-minute sleep, no cold start in front of judges).
If keeping the existing SQLite code untouched matters most, Railway's
persistent volume is the least disruptive option of all.
