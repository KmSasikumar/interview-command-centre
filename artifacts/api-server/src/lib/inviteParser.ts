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
  company?: string | null;
  role?: string | null;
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
  if (!fields.company || !fields.role) {
    flags.push("Needs confirmation");
  }
  if (!fields.eventTime && !fields.deadline) {
    if (fields.hasAmbiguousDate) {
      if (!flags.includes("Needs confirmation")) {
        flags.push("Needs confirmation");
      }
    } else {
      flags.push("Missing date");
    }
  } else if (fields.hasAmbiguousDate && !fields.eventTime) {
    if (!flags.includes("Needs confirmation")) {
      flags.push("Needs confirmation");
    }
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
  remindersEnabled = true,
  reminderHoursBefore = 24,
): string | null {
  if (!remindersEnabled || isDoneStatus(status)) return null;
  const now = Date.now();
  const windowLabel =
    reminderHoursBefore === 1 ? "1 hour" : `${reminderHoursBefore} hours`;
  if (deadline) {
    const diffHours = (deadline.getTime() - now) / (1000 * 60 * 60);
    if (diffHours > 0 && diffHours <= reminderHoursBefore) {
      return `Reminder · Deadline within ${windowLabel}`;
    }
  }
  if (eventTime) {
    const diffHours = (eventTime.getTime() - now) / (1000 * 60 * 60);
    if (diffHours > 0 && diffHours <= reminderHoursBefore) {
      return `Reminder · Starting within ${windowLabel}`;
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

function detectChannelFromText(text: string): string | null {
  if (/\blinkedin\b/i.test(text)) return "LinkedIn";
  if (/\bindeed\b/i.test(text)) return "Indeed";
  if (/\binternshala\b/i.test(text)) return "Internshala";
  if (/\bwhatsapp\b/i.test(text)) return "WhatsApp";
  if (/\b(?:gmail|subject:|from:.*@)\b/i.test(text)) return "Gmail";
  return null;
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

  // 1. Channel: prefer explicit user selection, else detect if mentioned in invite
  let channel =
    selectedChannel && selectedChannel.trim().length > 0
      ? selectedChannel.trim()
      : null;
  if (channel) {
    fieldSources.channel = "user";
  } else {
    const detected = detectChannelFromText(text);
    if (detected) {
      channel = detected;
      fieldSources.channel = "parser";
    }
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
    for (const candidate of linkCandidates) {
      excerpts.push({
        field: "link",
        text: candidate.excerpt,
        order: excerptOrder++,
      });
    }
  }

  // 3. Company extraction
  let company: string | null = null;
  const companyPatterns = [
    /(?:company|organization|employer)\s*[:\-]\s*([^\n,|]+)/i,
    /(?:[Ii]nterview|[Aa]ssessment|[Ii]nvitation|[Aa]pplication|[Cc]all)\s+(?:with|at|from)\s+([A-Z][A-Za-z0-9&.\- ]{1,40}?)(?=\s+(?:for|on|at|—|-|\|)|[.,;\n]|$)/,
    /([A-Z][A-Za-z0-9&.\- ]{2,40}?)\s+(?:is inviting you|would like to invite|has invited you|would like to schedule)/,
    /[Ff]rom\s+([A-Z][A-Za-z0-9&.\- ]{2,40}?)\s+(?:[Rr]ecruiting|[Tt]alent|[Tt]eam|[Hh]iring)/,
  ];
  for (const regex of companyPatterns) {
    const m = text.match(regex);
    if (m && m[1]) {
      const cleaned = m[1].trim().replace(/[.,;:\-]+$/, "").trim();
      if (cleaned.length >= 2) {
        company = cleaned;
        fieldSources.company = "parser";
        excerpts.push({
          field: "company",
          text: m[0].trim(),
          order: excerptOrder++,
        });
        break;
      }
    }
  }

  // 4. Role extraction
  let role: string | null = null;
  const rolePatterns = [
    /(?:role|position|job title|title)\s*[:\-]\s*([^\n,|]+)/i,
    /(?:for the|for our|for)\s+([A-Z][A-Za-z0-9/\- ]{2,50}?)\s+(?:role|position|interview|assessment|internship)/i,
  ];
  for (const regex of rolePatterns) {
    const m = text.match(regex);
    if (m && m[1]) {
      const cleaned = m[1].trim().replace(/[.,;:\-]+$/, "").trim();
      if (cleaned.length >= 2) {
        role = cleaned;
        fieldSources.role = "parser";
        excerpts.push({
          field: "role",
          text: m[0].trim(),
          order: excerptOrder++,
        });
        break;
      }
    }
  }

  // 5. Type extraction (Assessment vs Interview)
  let type: string | null = null;
  if (
    /\b(assessment|coding test|online test|take-home|hackerrank|codility|codesignal|assignment|challenge)\b/i.test(
      text,
    )
  ) {
    type = "Assessment";
    fieldSources.type = "parser";
  } else if (
    /\b(interview|panel|technical round|hiring manager|onsite|final round|phone screen|screening|recruiter call|intro call)\b/i.test(
      text,
    )
  ) {
    type = "Interview";
    fieldSources.type = "parser";
  }

  // 6. Date / time & deadline extraction
  let eventTime: Date | null = null;
  let deadline: Date | null = null;
  let hasAmbiguousDate = false;

  const explicitDateRegex =
    /\b(\d{4}-\d{2}-\d{2}(?:[T\s]\d{1,2}:\d{2}(?:\s*[AP]M)?)?|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4}(?:\s+(?:at\s+)?\d{1,2}(?::\d{2})?\s*(?:AM|PM))?)/gi;

  const isDeadlineContext = (snippet: string, idx: number): boolean => {
    const contextBefore = text.slice(Math.max(0, idx - 40), idx).toLowerCase();
    return /\b(due|deadline|submit by|complete by|before|expires|by)\b/.test(
      contextBefore,
    );
  };

  let dateMatch: RegExpExecArray | null;
  explicitDateRegex.lastIndex = 0;
  while ((dateMatch = explicitDateRegex.exec(text)) !== null) {
    const rawDate = dateMatch[1];
    const normalized = rawDate.replace(/\s+at\s+/i, " ");
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) {
      if (isDeadlineContext(rawDate, dateMatch.index)) {
        if (!deadline) {
          deadline = parsed;
          fieldSources.deadline = "parser";
          excerpts.push({
            field: "deadline",
            text: rawDate,
            order: excerptOrder++,
          });
        }
      } else if (!eventTime) {
        eventTime = parsed;
        fieldSources.eventTime = "parser";
        excerpts.push({
          field: "eventTime",
          text: rawDate,
          order: excerptOrder++,
        });
      }
    }
  }

  if (!eventTime && !deadline) {
    const relativeDayMatch = text.match(
      /\b((?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Tomorrow|Next\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*)(?:\s+(?:at\s+)?\d{1,2}(?::\d{2})?\s*(?:AM|PM))?)/i,
    );
    if (relativeDayMatch) {
      hasAmbiguousDate = true;
      excerpts.push({
        field: "eventTime",
        text: relativeDayMatch[1],
        order: excerptOrder++,
      });
    }
  }

  const missingFlags = computeMissingFlags({
    company,
    role,
    eventTime,
    deadline,
    selectedLink,
    linkCandidatesCount: linkCandidates.length,
    hasAmbiguousDate,
    status: "Scheduled",
  });

  const status = deriveStatus(eventTime, deadline, "Scheduled", missingFlags);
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
