# Notification Research Comparison — ChatGPT Deep Research vs Gemini Neon (30 Nov 2026)

Same prompt, same day. Supporting research only — never in the evidence pack.

| Tool | Mode | Result |
|---|---|---|
| ChatGPT (Plus) | Deep Research | DONE — 168 searches, 49 citations, 217 sources scanned. Chat: https://chatgpt.com/c/6b0d3a81-cde0-83e8-aacb-e57d261bbb09. Full text: `notification-chatgpt-30nov.md` |
| Gemini (Neon mode, Pro) | Normal chat | DONE — full report, named citations. Chat: https://gemini.google.com/app/1e8abe2aa79d604a. Full text: `notification-gemini-30nov.md` |

## Where they agree (the strong signal)

1. **Achievable.** 2–4 sends a day is trivial in volume. Android documents no
   per-day/per-hour quota on the listener. The risk is reliability, not volume.
2. **Event-driven, not polling.** The listener fires when a notification is
   posted. No published per-day send numbers exist for any app — the "how
   many times" question has no public answer.
3. **Zomato / Swiggy do NOT read notifications.** Both models found no
   evidence. The real precedents are Phone Link, Pushbullet, Join, KDE
   Connect, Truecaller, BuzzKill.
4. **Doze delays uploads, not capture.** Network is suspended while idle;
   uploads must queue (WorkManager) and flush at maintenance windows.
5. **OEM battery killers are the biggest real-world risk in India** —
   Xiaomi, Oppo, Vivo, Realme, OnePlus kill background listeners. (Note:
   the owner's own phone is a Vivo V2202.)
6. **Play Store rules:** prominent disclosure, privacy policy, HTTPS, no
   selling notification data. On-device filtering + only job notifications
   leave the phone is the gap no existing app covers.
7. **Keep-alive:** durable queue, health checks, requestRebind() after
   disconnection, publish on Play (avoid sideloading friction on Android 13+).

## Where they differ — and what it changes

| Point | ChatGPT Deep Research | Gemini Neon | Resolution |
|---|---|---|---|
| The ~100-character truncation | VERIFIED FALSE as an Android rule. Android exposes EXTRA_TEXT, EXTRA_BIG_TEXT, EXTRA_TEXT_LINES — no 100-char cap exists. | Stated as fact ("~100 chars, truncated"). | **ChatGPT is right.** The 100-char figure was our assumption, not an Android limit. WhatsApp/Internshala may still shorten on their side — that is unmeasured and must be tested on real devices. All docs corrected 30 Nov. |
| Foreground service as keep-alive | Do NOT make it the default. Android 15/16 constrain foreground services; use requestRebind() instead. | Recommended as fallback ("Listening for interview invites"). | ChatGPT's caution wins: rebind first, foreground service only if rebind fails. |
| Battery whitelisting | Conditional only — ask only after observed failures; requesting it for every user is Play-policy-sensitive. | Guide every user to Unrestricted / Autostart / lock in Recents. | ChatGPT's conditional approach is safer for Play review. |
| Feasibility framing | Two-tier: HIGH for "2–4 updates/day with eventual delivery", MEDIUM/LOW for "guaranteed, instant capture of every invite." | "Achievable" with conditions. | Use ChatGPT's framing in the plan — never promise "we catch every invite." |
| India privacy law | India's DPDP Rules notified 13 Nov 2025 — consent must be specific and purpose-limited; data minimization applies. | Not covered. | ChatGPT only. Add DPDP consent + minimization to the build requirements. |
| WhatsApp text extraction | Notes EXTRA_BIG_TEXT exists but says payload quality is the biggest unresolved issue — must be measured on real devices/accounts. | Specific: read EXTRA_BIG_TEXT + MessagingStyle bundles (EXTRA_MESSAGES), not just EXTRA_TEXT. | Both useful — Gemini's is the concrete implementation note, ChatGPT's is the validation warning. |
| Validation | Pre-launch matrix: Android 11–16, OEMs, screen on/off, Doze via ADB, Battery Saver, reboot, no-network, sideload vs Play. Go/no-go metric = end-to-end delivery rate. | Daily heartbeat check; monitor onListenerDisconnected(). | Combine: Gemini's heartbeat + ChatGPT's delivery-rate metric. |

## Verdict

**ChatGPT Deep Research was stronger again** — broader inventory (13 apps),
deeper sourcing (49 citations), and it caught our own wrong assumption (the
100-char cap). **Gemini's sharpest bits** are the concrete implementation
notes (EXTRA_BIG_TEXT + MessagingStyle bundles, sideloaded-APK restricted
settings, OTP redaction on Android 15). Use ChatGPT's architecture and
framing, Gemini's implementation notes, and correct the 100-char claim
everywhere it appears in our docs.

## What this means for the plan

- The companion is achievable as designed: capture locally at once, upload
  eventually via a durable queue. 2–4 sends/day is not a limit problem.
- Never promise instant or complete capture. The honest promise: "when a
  supported app posts an accessible notification and Android permits the
  listener, we capture it locally and deliver it as soon as connectivity
  allows."
- Before launch, measure real WhatsApp/Internshala notification payloads on
  real devices (esp. Vivo) — that is the one thing neither model could
  answer from docs alone.
