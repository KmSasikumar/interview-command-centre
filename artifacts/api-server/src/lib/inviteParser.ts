import type {
  CandidateExcerptRecord,
  FieldSourcesRecord,
  LinkCandidateRecord,
} from "@workspace/db";

export interface ParsedInviteResult {
  company: string | null;
  role: string | null;
  channel: string | null;
  type: string | null;
  status: string;
  eventTime: Date | null;
  deadline: Date | null;
  selectedLink: string | null;
  missingFlags: string[];
  fieldSources: FieldSourcesRecord;
  linkCandidates: LinkCandidateRecord[];
  excerpts: CandidateExcerptRecord[];
  reminderStrip: string | null;
  importReason: string;
}

const URL_REGEX = /https?:\/\/[^\s<>()]+/gi;

function labelForUrl(url: string, index: number): string {
  const lower = url.toLowerCase();
  if (lower.includes("meet.google.com")) return "Google Meet link";
  if (lower.includes("zoom.us")) return "Zoom meeting link";
  if (lower.includes("teams.microsoft.com")) return "Microsoft Teams link";
  if (lower.includes("hackerrank.com")) return "HackerRank assessment";
  if (lower.includes("codility.com")) return "Codility assessment";
  if (lower.includes("codesignal.com")) return "CodeSignal assessment";
  if (lower.includes("calendly.com")) return "Scheduling link";
  return `Candidate link ${index + 1}`;
}

export function isDoneStatus(status: string | null | undefined): boolean {
  return (status ?? "").trim().toLowerCase() === "done";
}

export function computeMissingFlags(fields: {
  eventTime: Date | null;
  deadline: Date | null;
  selectedLink: string | null;
  linkCandidatesCount: number;
  hasAmbiguousDate: boolean;
  status: string;
}): string[] {
  if (isDoneStatus(fields.status)) {
    return [];
  }
  const flags: string[] = [];
  if (!fields.eventTime && !fields.deadline) {
    if (fields.hasAmbiguousDate) {
      flags.push("Needs confirmation");
    } else {
      flags.push("Missing date");
    }
  } else if (fields.hasAmbiguousDate && !fields.eventTime) {
    flags.push("Needs confirmation");
  }
  if (!fields.selectedLink) {
    flags.push("Missing link");
  }
  return flags;
}

export function computeReminderStrip(
  eventTime: Date | null,
  deadline: Date | null,
  status: string,
): string | null {
  if (isDoneStatus(status)) return null;
  const now = Date.now();
  if (deadline) {
    const diffHours = (deadline.getTime() - now) / (1000 * 60 * 60);
    if (diffHours > 0 && diffHours <= 24) {
      return "Reminder · Deadline in 24 hours";
    }
  }
  if (eventTime) {
    const diffHours = (eventTime.getTime() - now) / (1000 * 60 * 60);
    if (diffHours > 0 && diffHours <= 24) {
      return "Reminder · Starting within 24 hours";
    }
  }
  return null;
}

export function deriveStatus(
  eventTime: Date | null,
  deadline: Date | null,
  currentStatus: string,
  missingFlags: string[],
): string {
  if (isDoneStatus(currentStatus)) return "Done";
  const now = Date.now();
  const target = eventTime ?? deadline;
  if (target && target.getTime() < now) {
    return "Overdue";
  }
  if (missingFlags.length > 0 && !target) {
    return "Pending";
  }
  return "Scheduled";
}

export function parseRawInvite(
  rawInvite: string,
  selectedChannel: string | null | undefined,
): ParsedInviteResult {
  const text = rawInvite.trim();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const fieldSources: FieldSourcesRecord = {};
  const excerpts: CandidateExcerptRecord[] = [];
  let excerptOrder = 1;

  // 1. Channel (only from explicit user selection, never guessed)
  const channel =
    selectedChannel && selectedChannel.trim().length > 0
      ? selectedChannel.trim()
      : null;
  if (channel) {
    fieldSources.channel = "user";
  }

  // 2. URLs in exact paste order
  const linkCandidates: LinkCandidateRecord[] = [];
  const seenUrls = new Set<string>();
  let match: RegExpExecArray | null;
  URL_REGEX.lastIndex = 0;
  while ((match = URL_REGEX.exec(text)) !== null) {
    const cleanUrl = match[0].replace(/[.,;:!?)]+$/, "");
    if (seenUrls.has(cleanUrl)) continue;
    seenUrls.add(cleanUrl);
    const containingLine =
      lines.find((l) => l.includes(cleanUrl)) ?? cleanUrl;
    const order = linkCandidates.length + 1;
    linkCandidates.push({
      url: cleanUrl,
      label: labelForUrl(cleanUrl, linkCandidates.length),
      excerpt: containingLine.slice(0, 140),
      order,
    });
  }

  let selectedLink: string | null = null;
  if (linkCandidates.length === 1) {
    selectedLink = linkCandidates[0].url;
    fieldSources.selectedLink = "parser";
    excerpts.push({
      field: "link",
      text: linkCandidates[0].excerpt,
      order: excerptOrder++,
    });
  } else if (linkCandidates.length > 1) {
    // Competing candidates: leave selectedLink blank so the user chooses
    for (const candidate of linkCandidates) {
      excerpts.push({
        field: "link",
        text: candidate.excerpt,
        order: excerptOrder++,
      });
    }
  }

  // 3. Company extraction (only when explicitly labelled or clear cue)
  let company: string | null = null;
  const companyPatterns = [
    /(?:company|organization|employer)\s*[:\-]\s*([^\n,|]+)/i,
    /(?:interview|assessment|invitation|application)\s+(?:with|at|from)\s+([A-Z][A-Za-z0-9&.\- ]{1,40})/,
    /from\s+([A-Z][A-Za-z0-9&.\- ]{2,40})\s+(?:recruiting|talent|team|hiring)/i,
  ];
  for (const regex of companyPatterns) {
    const m = text.match(regex);
    if (m && m[1]) {
      company = m[1].trim().replace(/[.,;]+$/, "");
      fieldSources.company = "parser";
      excerpts.push({
        field: "company",
        text: m[0].trim(),
        order: excerptOrder++,
      });
      break;
    }
  }

  // 4. Role extraction (only when explicitly stated)
  let role: string | null = null;
  const rolePatterns = [
    /(?:role|position|title)\s*[:\-]\s*([^\n,|]+)/i,
    /(?:for the|for our|for)\s+([A-Z][A-Za-z0-9/\- ]{2,45}?)\s+(?:role|position|interview|assessment)/i,
  ];
  for (const regex of rolePatterns) {
    const m = text.match(regex);
    if (m && m[1]) {
      role = m[1].trim().replace(/[.,;]+$/, "");
      fieldSources.role = "parser";
      excerpts.push({
        field: "role",
        text: m[0].trim(),
        order: excerptOrder++,
      });
      break;
    }
  }

  // 5. Type extraction (Assessment vs Interview vs Screening)
  let type: string | null = null;
  if (
    /\b(assessment|coding test|online test|take-home|hackerrank|codility|codesignal|assignment)\b/i.test(
      text,
    )
  ) {
    type = "Assessment";
    fieldSources.type = "parser";
  } else if (/\b(phone screen|screening|recruiter call|intro call)\b/i.test(text)) {
    type = "Screening";
    fieldSources.type = "parser";
  } else if (
    /\b(interview|panel|technical round|hiring manager|onsite|final round)\b/i.test(
      text,
    )
  ) {
    type = "Interview";
    fieldSources.type = "parser";
  }

  // 6. Date / time extraction: only parse full explicit dates; ambiguous relative phrases stay null + Needs confirmation
  let eventTime: Date | null = null;
  let deadline: Date | null = null;
  let hasAmbiguousDate = false;

  const explicitIsoMatch = text.match(
    /\b(\d{4}-\d{2}-\d{2})(?:[T\s](\d{1,2}:\d{2}(?:\s*[AP]M)?))?/i,
  );
  const explicitMonthMatch = text.match(
    /\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4}(?:\s+(?:at\s+)?\d{1,2}(?::\d{2})?\s*(?:AM|PM))?)/i,
  );
  const relativeDayMatch = text.match(
    /\b((?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Tomorrow|Next\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*)(?:\s+(?:at\s+)?\d{1,2}(?::\d{2})?\s*(?:AM|PM))?)/i,
  );

  const isDeadlineContext = (snippet: string): boolean => {
    const idx = text.indexOf(snippet);
    const contextBefore = text.slice(Math.max(0, idx - 35), idx).toLowerCase();
    return /\b(due|deadline|submit by|complete by|before|expires)\b/.test(
      contextBefore,
    );
  };

  if (explicitIsoMatch) {
    const rawDate = explicitIsoMatch[0];
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      if (isDeadlineContext(rawDate)) {
        deadline = parsed;
        fieldSources.deadline = "parser";
        excerpts.push({
          field: "deadline",
          text: rawDate,
          order: excerptOrder++,
        });
      } else {
        eventTime = parsed;
        fieldSources.eventTime = "parser";
        excerpts.push({
          field: "eventTime",
          text: rawDate,
          order: excerptOrder++,
        });
      }
    }
  } else if (explicitMonthMatch) {
    const rawDate = explicitMonthMatch[1];
    const normalized = rawDate.replace(/\s+at\s+/i, " ");
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) {
      if (isDeadlineContext(rawDate)) {
        deadline = parsed;
        fieldSources.deadline = "parser";
        excerpts.push({
          field: "deadline",
          text: rawDate,
          order: excerptOrder++,
        });
      } else {
        eventTime = parsed;
        fieldSources.eventTime = "parser";
        excerpts.push({
          field: "eventTime",
          text: rawDate,
          order: excerptOrder++,
        });
      }
    }
  } else if (relativeDayMatch) {
    // Ambiguous relative time (e.g. "Friday 3 PM"): do not invent a calendar date!
    hasAmbiguousDate = true;
    excerpts.push({
      field: "eventTime",
      text: relativeDayMatch[1],
      order: excerptOrder++,
    });
  }

  const missingFlags = computeMissingFlags({
    eventTime,
    deadline,
    selectedLink,
    linkCandidatesCount: linkCandidates.length,
    hasAmbiguousDate,
    status: "scheduled",
  });

  const status = deriveStatus(eventTime, deadline, "scheduled", missingFlags);
  fieldSources.status = "parser";

  const reminderStrip = computeReminderStrip(eventTime, deadline, status);

  return {
    company,
    role,
    channel,
    type,
    status,
    eventTime,
    deadline,
    selectedLink,
    missingFlags,
    fieldSources,
    linkCandidates,
    excerpts,
    reminderStrip,
    importReason: channel
      ? `Imported from manual paste (${channel})`
      : "Imported from manual paste",
  };
}
