# Stage 1 · Understand

## I am sure

### The problem

Interview and assessment invites arrive in Gmail threads, LinkedIn messages, the Indeed Message Center, Internshala chats, and WhatsApp messages. When details are spread across five channels, it is easy to lose track of a deadline or overlook a missing confirmation.

In the real example from the README, a remote interview was agreed for Friday at 3 PM. Neither a confirmation nor a meeting link arrived, and the interview never happened. A single timeline gives the candidate one place to see the agreed time and notice that the link is still missing.

### Who it is for

Indian freshers looking for jobs or internships who need to keep track of interviews, assessments, and screenings across several channels.

### User stories

- As a candidate, I want to paste an invite from any of the five channels so I can save its details in one place.
- As a candidate, I want missing details to stay blank so I can tell what still needs confirmation.
- As a candidate, I want to see upcoming interviews and deadlines in time order, with countdowns, so I can decide what needs my attention first.
- As a candidate, I want to update each item's status as it progresses and keep a short prep note with the relevant interview.
- As a candidate, I want a reminder before a deadline so I have time to act.

### V1 scope

- **Inbox.** Manually paste invite text from any of the five channels. Extract company, role, date and time, link, and type (interview, assessment, or screening) when the pasted text supplies them.
- **Timeline.** Show live items chronologically with deadlines and countdowns where dates are known.
- **Status.** Track Applied → Invite → Scheduled → Done → Offer / Rejected per item, based on information from the invite or the user.
- **Prep notes and reminders.** Keep a short note per interview and alert the user to upcoming deadlines.

Auto-applying, résumé tailoring, automatic account sync (including Gmail and LinkedIn), and sending messages on the user's behalf are out of scope. Every tracked fact must come from the invite or the user. Missing facts stay missing.

## I suspect

### Risks and unknowns

- **Manual capture.** Users may still miss an invite they never paste. It is unclear whether the convenience of one timeline will make manual capture a habit.
- **Ambiguous invites.** Phrases such as “Friday at 3” may lack a calendar date or time zone. A thread may also contain several dates or links. How often this happens and how users should resolve it need validation.
- **Reminder delivery.** The right lead time and delivery method are unknown. A reminder can surface a known deadline. The candidate still needs to notice missing details and follow up.
- **Privacy.** Pasted invites may contain personal information or private meeting links. Testing and submission evidence need examples that can be shared safely.

### Proposed success criteria for 29 Nov–29 Dec 2026

- Demonstrate manual capture with one representative invite from each of the five channels. Verify that extracted values match the source and missing values stay blank. Include a Friday 3 PM example with no meeting link and verify that the link stays blank.
- Demonstrate the workflow end to end. Pasted items appear in chronological order when their times are known, countdowns reflect their deadlines, status changes and prep notes persist, and a test reminder arrives before its deadline.
- Pass the unit and workflow tests using isolated test data, and smoke-test the deployed app on its live Render URL.
- Use the app to track the owner's live interviews during the Operate stage. Record any capture, parsing, or reminder issues that surface.
- Have the live URL, repository with AGENTS.md, and Codex evidence pack ready for the 29 Dec submission.
