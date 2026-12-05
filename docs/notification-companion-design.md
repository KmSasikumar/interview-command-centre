# Notification Reading — ICC Android App Feature — Design (rewritten 30 Nov 2026)

CORRECTION (owner, 30 Nov ~15:43 IST): there is no separate companion app.
ICC IS one Android app. This document describes the notification-reading
feature of that app. It reads the phone's notifications, picks out
interview invites from WhatsApp and Internshala, and sends only those to
the timeline. Everything else stays on the phone.

CORRECTION (Codex rounds 1–2, 30 Nov): the probe, exact-offline-window,
Play-first and 1h-reminder wording below is SUPERSEDED by
docs/design-plan-30nov.md §14, which governs where they disagree. In
short: the probe is a plain check-in message, not a diagnostic; the
server records offline BOUNDS (last acknowledgement to next observation),
never an exact window; the hackathon ships a signed APK, Play is a
post-hackathon path; reminders are 24h only.

## How it works (the loop)

1. A recruiter message arrives — WhatsApp or Internshala posts a notification.
2. The app's NotificationListenerService catches it the moment it is
   posted (event-driven — it reacts, it never polls).
3. On-device filter: package allowlist first (only com.whatsapp and the
   verified Internshala package), then positive job matching (interview,
   shortlisted, assessment, HR, hiring, offer, Google Meet, Zoom...).
   Anything that does not match is dropped on the phone. Nothing personal,
   banking, or OTP ever leaves the device.
4. The match is written to a local queue immediately (Room/SQLite).
5. The queue uploads when connectivity allows (WorkManager,
   NetworkType.CONNECTED). Capture and upload are two separate steps.
6. The app parses the invite (company, role, date, time, link) or marks it
   "check this" — never guesses. Relative dates ("tomorrow at 3") are parsed
   at capture time, using the capture timestamp.
7. One timeline line appears, in date order. Reminders 24h + 1h before.
   After the interview, the outcome is recorded and the loop repeats.

## Sending — how often

There is no fixed number and no schedule. One send per job invite, whenever
it arrives. Expect roughly 2–4 a day; even ten times that is fine — there is
no Android quota on the listener, and Phone Link / Pushbullet mirror every
notification all day. The number is set by how many invites arrive, not by
the app.

## The text it reads

There is NO 100-character Android cap (verified false, 30 Nov). Android
exposes the full text (EXTRA_TEXT, EXTRA_BIG_TEXT, EXTRA_TEXT_LINES). The
app reads the expanded text. WhatsApp itself may still shorten or
group a message — that is WhatsApp's choice, and it must be measured on real
devices before launch.

## Heartbeat — the hourly ping

Every hour the app sends a tiny ping to the server. The ping is not
just "I'm alive" — it carries the listener's state:

- notification permission still granted?
- listener currently connected?
- when was the last notification seen?
- when was the last successful upload?

A plain "I'm alive" is not enough: the listener can die silently while pings
keep flowing, and the server would think everything is fine while invites
are missed. The ping is cheap (tiny JSON, negligible battery).

Doze may delay pings overnight, so hourly is the request, not a guarantee —
gaps of a few hours while idle are expected and fine.

## Offline detection

- The PHONE knows instantly when its internet goes off (Android tells the
  app the moment connectivity drops).
- The SERVER only learns by absence — it cannot tell "internet off" from
  "phone off" or "app killed".
- On reconnect the app reports the exact offline window, so the
  timeline shows the gap instead of just silence.

## Flapping guard

A 1-minute off/on is not offline. If the phone goes off and on three times
in a few minutes, nothing triggers. Only a gap longer than ~30 minutes counts
as a real offline event; shorter gaps are ignored.

## Escalation ladder — one fix for all the failure modes

1. Hourly ping (normal).
2. A ping is missed → the server re-checks every 10 minutes for 2 hours.
   (Server-side re-checks only — nothing can be pushed into an offline phone.)
3. At 2 hours the app sends a probe message — a gentle check-in the user
   would notice — and watches whether the user reads or verifies it.
   The probe only lands if the phone has signal. If the user reads it, the
   phone is online and only the notification reading is dead. If nothing is read, the
   phone is likely truly offline.
4. No read → the server re-checks every 5 minutes.
5. If it continues for 2 or more hours → trigger the offline flow: a visible
   "no notifications captured since X" warning in the app dashboard, plus a catch-up
   run the moment the phone is back.

The ladder is for the "something is wrong" case, so ~4 hours to confirm is
fine — the normal path (listener + queue) handles the everyday case. The
probe respects quiet hours (no probing 11 PM–7 AM unless an interview is
due today).

## Catch-up on reconnect

The moment the phone is back online, the app reads all notifications
still active on the phone (getActiveNotifications) and flushes its queue.
Dedupe: every event carries its own ID, so a retry after Doze/offline never
creates a duplicate entry, and an invite that also arrived by Gmail or
calendar merges into one entry, not three.

LIMIT: the catch-up is lossy. It can only read notifications still active —
dismissed or grouped ones are gone, and apps may not re-post at all after
the phone was off. It is a best-effort sweep, never a replay log.

## Keeping it alive

- Queue uploads with WorkManager — survives Doze and offline periods.
- On listener disconnect, call requestRebind() — the supported recovery.
  A permanent foreground service is NOT the default (newer Android constrains
  it); use it only if rebind keeps failing.
- OEM onboarding checklist: battery Unrestricted, Autostart on, lock the app
  in Recents. Vivo, Xiaomi, Oppo, Realme kill background apps aggressively —
  the owner's own phone is a Vivo, so this is tested on the real device.
- Battery-whitelisting guidance is conditional: only ask after observed
  failures, not for every user (Play-policy-sensitive).
- Publish on Play Store, not sideloaded — avoids Android 13+ Restricted
  Settings friction and gives a clean install path.
- Health checks distinguish four states: permission granted, listener
  connected, last notification observed, last successful upload. The server
  dashboard shows them plainly ("notification reading alive? last capture when?").

## Battery conservation + settings screen (owner addition, 30 Nov)

The app is already light on battery by design: it only acts when a
notification arrives, and the hourly ping is a tiny JSON. The settings screen
makes that visible and gives the user control:

- Battery status — shows battery used by the app (last 24h) and
  current mode.
- Battery saver toggle — heartbeat every 2 hours instead of 1 (the offline
  thresholds stretch with it: silence counts after 4–6 hours instead of
  2–3). Uploads of matched invites still go at once — invites are
  time-sensitive and are never delayed for battery.
- Upload on mobile data — on/off. Off means uploads wait for WiFi (only for
  users who want it; default on, because an invite delayed is an invite
  missed).
- Quiet hours — no probe messages 11 PM–7 AM unless an interview is due
  today.
- Permissions status — notification access on/off, battery optimization
  state, listener connected or not, with a one-tap fix for each.
- "Why was this imported?" log + delete my data.

The web app gets a settings screen too: reminder lead times (24h / 1h),
quiet hours, data export, delete all data.

## Privacy

- Package allowlist before any content is read. Positive matching for
  WhatsApp (recruiter/business signals + job words), never negative filtering.
- Only the extracted job fields leave the phone (company, role, date/time,
  link, short excerpt) — never the raw notification, never personal chats,
  never banking or OTP, by construction, not by policy.
- Local "Why was this imported?" screen: which rule matched, with delete /
  correct. Local audit log of what was sent and why.
- Play Store: prominent disclosure before requesting Notification Access,
  privacy policy, HTTPS only, no selling data.
- India DPDP Rules (notified 13 Nov 2025): consent specific and
  purpose-limited; data minimisation — the app only ever collects what the
  job needs.

## The honest promise

"2–4 useful updates per day with eventual delivery." Never "we catch every
interview invite." The defensible promise is: when a supported app posts an
accessible notification and Android permits the listener, we capture it
locally and deliver it as soon as connectivity allows.

## Validation before launch (must be measured, not assumed)

- Real WhatsApp / Internshala notification payloads on real devices and real
  accounts — what text actually arrives in the notification.
- Matrix: Android 11–16, OEMs common among Indian freshers (esp. Vivo),
  screen on/off, overnight idle, Doze forced by ADB, Battery Saver, OEM
  sleep modes, permission revoked/re-granted, reboot, no-network, sideloaded
  vs Play-installed builds.
- Go/no-go metric is end-to-end delivery rate: eligible notification posted
  → observed → classified correctly → queued → acknowledged by the server.
  Not "did the listener stay alive?"
