import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type {
  AppSettings,
  AppSettingsUpdate,
  InterviewItem,
  InterviewItemUpdate,
} from "@workspace/api-client-react";

const DEMO_STORAGE_KEY = "icc_demo_mode";

function computeDemoReminderStrip(
  eventTime: string | null,
  deadline: string | null,
  status: string,
  remindersEnabled: boolean,
  reminderHoursBefore: number,
  reminderDismissed: boolean,
): string | null {
  if (reminderDismissed || !remindersEnabled || status.toLowerCase() === "done") return null;
  const targetIso = eventTime ?? deadline;
  if (!targetIso) return null;
  const diffHours = (new Date(targetIso).getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours < 0 || diffHours > reminderHoursBefore) return null;
  const label = reminderHoursBefore === 1 ? "1 hour" : `${reminderHoursBefore} hours`;
  return eventTime ? `Reminder · Starting within ${label}` : `Reminder · Due within ${label}`;
}

function makeInitialSettings(): AppSettings {
  return {
    id: 0,
    remindersEnabled: true,
    reminderHoursBefore: 24,
    notificationCaptureEnabled: false,
    batterySaverEnabled: false,
    uploadOnMobileData: false,
    quietHoursEnabled: false,
    quietHoursStart: "22:00",
    quietHoursEnd: "08:00",
    batteryStatus: null,
    notificationAccessStatus: null,
    batteryOptimizationState: null,
    listenerConnectionState: null,
    aiIngestStatus: "idle",
    onboardingCompleted: true,
    onboardingMode: null,
    onboardingStep: 0,
    observedFailure: false,
  };
}

function makeInitialDemoItems(settings: AppSettings): InterviewItem[] {
  const now = Date.now();
  const h = (hours: number) => new Date(now + hours * 3600 * 1000).toISOString();
  const created = new Date(now - 72 * 3600 * 1000).toISOString();

  const raw: Omit<InterviewItem, "reminderStrip">[] = [
    {
      id: 1001,
      company: "Razorpay",
      role: "SDE-1 (Backend) · Technical Round 1",
      channel: "Gmail",
      type: "Interview",
      status: "Scheduled",
      eventTime: h(4),
      deadline: null,
      selectedLink: "https://meet.google.com/rzp-sde1-round1",
      missingFlags: [],
      fieldSources: {
        company: "parsed",
        role: "parsed",
        eventTime: "parsed",
        selectedLink: "parsed",
        channel: "parsed",
        type: "parsed",
      },
      linkCandidates: [
        {
          label: "Google Meet",
          url: "https://meet.google.com/rzp-sde1-round1",
          excerpt: "Join your DSA & system fundamentals interview via Google Meet.",
          order: 0,
        },
      ],
      excerpts: [
        { field: "company", text: "Razorpay Campus Hiring", order: 0 },
        { field: "role", text: "SDE-1 (Backend) · Technical Round 1", order: 1 },
        { field: "eventTime", text: "Scheduled in 4 hours (60 min DSA + SQL)", order: 2 },
      ],
      rawInvite:
        "From: campus-hiring@razorpay.com\nSubject: Technical Round 1 — SDE-1 (Backend) at Razorpay\n\nHi,\nYour Technical Round 1 interview for SDE-1 (Backend) is confirmed for today.\nJoin link: https://meet.google.com/rzp-sde1-round1\nPlease keep a code editor ready for DSA and database design questions.",
      prepNote: "Revise sliding window, PostgreSQL indexing, and REST API idempotency.",
      reminderDismissed: false,
      importReason: "Demo sample invite from Gmail",
      createdAt: created,
      updatedAt: created,
    },
    {
      id: 1002,
      company: "Atlassian",
      role: "Graduate Software Engineer · HackerRank OA",
      channel: "LinkedIn",
      type: "Assessment",
      status: "Pending",
      eventTime: null,
      deadline: h(-3),
      selectedLink: "https://www.hackerrank.com/tests/atlassian-grad-2026",
      missingFlags: [],
      fieldSources: {
        company: "parsed",
        role: "parsed",
        deadline: "parsed",
        selectedLink: "parsed",
        channel: "parsed",
        type: "parsed",
      },
      linkCandidates: [
        {
          label: "HackerRank Test",
          url: "https://www.hackerrank.com/tests/atlassian-grad-2026",
          excerpt: "90-minute coding assessment (3 algorithmic problems).",
          order: 0,
        },
      ],
      excerpts: [
        { field: "company", text: "Atlassian University Recruiting", order: 0 },
        { field: "deadline", text: "Submission window closed 3 hours ago", order: 1 },
      ],
      rawInvite:
        "LinkedIn message from Atlassian Recruiting:\nComplete your Graduate Software Engineer HackerRank OA before the deadline.\nTest link: https://www.hackerrank.com/tests/atlassian-grad-2026",
      prepNote: "Email recruiter if extension is possible.",
      reminderDismissed: false,
      importReason: "Demo sample invite from LinkedIn",
      createdAt: created,
      updatedAt: created,
    },
    {
      id: 1003,
      company: "Zoho",
      role: "Software Developer · Machine Coding Round",
      channel: "Indeed",
      type: "Interview",
      status: "Scheduled",
      eventTime: h(30),
      deadline: null,
      selectedLink: "https://meeting.zoho.in/meeting/zoho-campus-round2",
      missingFlags: [],
      fieldSources: {
        company: "parsed",
        role: "parsed",
        eventTime: "parsed",
        selectedLink: "parsed",
        channel: "parsed",
        type: "parsed",
      },
      linkCandidates: [
        {
          label: "Zoho Meeting",
          url: "https://meeting.zoho.in/meeting/zoho-campus-round2",
          excerpt: "Low-level design & console application build (90 mins).",
          order: 0,
        },
      ],
      excerpts: [
        { field: "company", text: "Zoho Corporation", order: 0 },
        { field: "eventTime", text: "Tomorrow — 90 min machine coding", order: 1 },
      ],
      rawInvite:
        "Indeed interview confirmation:\nCompany: Zoho\nRole: Software Developer · Machine Coding Round\nJoin: https://meeting.zoho.in/meeting/zoho-campus-round2",
      prepNote: "Practice clean OOP design in Java/TypeScript (taxi booking / splitwise).",
      reminderDismissed: false,
      importReason: "Demo sample invite from Indeed",
      createdAt: created,
      updatedAt: created,
    },
    {
      id: 1004,
      company: null,
      role: "Full-Stack Intern to FTE",
      channel: "WhatsApp",
      type: "Interview",
      status: "Pending",
      eventTime: null,
      deadline: null,
      selectedLink: null,
      missingFlags: ["Missing company", "Missing date", "Missing link"],
      fieldSources: {
        role: "parsed",
        channel: "user",
        type: "parsed",
      },
      linkCandidates: [],
      excerpts: [
        { field: "role", text: "Full-Stack Intern to FTE", order: 0 },
        { field: "date", text: "Will share slot and Meet link shortly", order: 1 },
      ],
      rawInvite:
        "Hi, we shortlisted your profile for the Full-Stack Intern to FTE interview. Will share the exact slot and Google Meet link shortly.",
      prepNote: "",
      reminderDismissed: false,
      importReason: "Demo sample invite from WhatsApp with missing facts flagged",
      createdAt: created,
      updatedAt: created,
    },
    {
      id: 1005,
      company: "Postman",
      role: "Software Engineering Intern · Recruiter Screen",
      channel: "Internshala",
      type: "Interview",
      status: "Done",
      eventTime: h(-48),
      deadline: null,
      selectedLink: "https://zoom.us/j/98451234567",
      missingFlags: [],
      fieldSources: {
        company: "parsed",
        role: "parsed",
        eventTime: "parsed",
        selectedLink: "parsed",
        channel: "parsed",
        type: "parsed",
      },
      linkCandidates: [
        {
          label: "Zoom",
          url: "https://zoom.us/j/98451234567",
          excerpt: "20-min intro call with recruiter.",
          order: 0,
        },
      ],
      excerpts: [{ field: "company", text: "Postman", order: 0 }],
      rawInvite:
        "Internshala message from Postman:\nRecruiter screening call for Software Engineering Intern.\nZoom: https://zoom.us/j/98451234567",
      prepNote: "Went well — awaiting technical round invite.",
      reminderDismissed: false,
      importReason: "Demo sample invite from Internshala",
      createdAt: created,
      updatedAt: created,
    },
  ];

  return raw.map((it) => ({
    ...it,
    reminderStrip: computeDemoReminderStrip(
      it.eventTime,
      it.deadline,
      it.status,
      settings.remindersEnabled,
      settings.reminderHoursBefore,
      it.reminderDismissed,
    ),
  }));
}

function recomputeFlags(item: Pick<InterviewItem, "company" | "role" | "eventTime" | "deadline" | "selectedLink">): string[] {
  const flags: string[] = [];
  if (!item.company?.trim()) flags.push("Missing company");
  if (!item.role?.trim()) flags.push("Missing role");
  if (!item.eventTime && !item.deadline) flags.push("Missing date");
  if (!item.selectedLink?.trim()) flags.push("Missing link");
  return flags;
}

function parseDemoInvite(rawInvite: string, chosenChannel: string | null | undefined, nextId: number, settings: AppSettings): InterviewItem {
  const text = rawInvite.trim();
  const lower = text.toLowerCase();

  // Channel detection
  let channel: string | null = chosenChannel ?? null;
  if (!channel) {
    if (lower.includes("linkedin")) channel = "LinkedIn";
    else if (lower.includes("indeed")) channel = "Indeed";
    else if (lower.includes("internshala")) channel = "Internshala";
    else if (lower.includes("whatsapp")) channel = "WhatsApp";
    else if (lower.includes("gmail") || lower.includes("subject:") || lower.includes("from:")) channel = "Gmail";
  }

  // Type detection
  const isAssessment = /\b(assessment|coding test|hackerrank|codility|mettl|shl|oa|online test|assignment)\b/i.test(text);
  const type = isAssessment ? "Assessment" : "Interview";

  // URLs
  const urls = Array.from(new Set(text.match(/https?:\/\/[^\s<>"')]+/gi) ?? []));
  const linkCandidates = urls.map((url, i) => ({
    label: /meet\.google/i.test(url)
      ? "Google Meet"
      : /zoom\.us/i.test(url)
        ? "Zoom"
        : /teams\.microsoft/i.test(url)
          ? "Microsoft Teams"
          : /hackerrank|codility|leetcode/i.test(url)
            ? "Assessment link"
            : `Link ${i + 1}`,
    url,
    excerpt: "",
    order: i,
  }));
  const selectedLink = urls[0] ?? null;

  // Company extraction (explicit labels or "with <Company>" / "at <Company>")
  let company: string | null = null;
  const companyMatch =
    text.match(/^\s*company\s*[:\-]\s*(.+)$/im) ??
    text.match(/\b(?:interview|assessment|call|round)\s+(?:with|at)\s+([A-Z][A-Za-z0-9.& -]{1,40})/m);
  if (companyMatch?.[1]) {
    company = companyMatch[1].trim().replace(/[.,;:]+$/, "");
  }

  // Role extraction
  let role: string | null = null;
  const roleMatch =
    text.match(/^\s*(?:role|position|job title)\s*[:\-]\s*(.+)$/im) ??
    text.match(/\bfor\s+(?:the\s+)?([A-Z][A-Za-z0-9/+ .-]{2,50}?)\s+(?:role|position|interview|round|assessment)\b/m);
  if (roleMatch?.[1]) {
    role = roleMatch[1].trim().replace(/[.,;:]+$/, "");
  }

  // Date/time extraction
  let eventTime: string | null = null;
  let deadline: string | null = null;
  const dateLineMatch =
    text.match(/^\s*(?:date|time|when|scheduled|slot)\s*[:\-]\s*(.+)$/im) ??
    text.match(/^\s*(?:deadline|due(?:\s+by)?|submit\s+by)\s*[:\-]\s*(.+)$/im) ??
    text.match(/\b(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?)\b/);
  if (dateLineMatch?.[1]) {
    const parsed = Date.parse(dateLineMatch[1].trim());
    if (!Number.isNaN(parsed)) {
      const iso = new Date(parsed).toISOString();
      if (/deadline|due|submit/i.test(dateLineMatch[0])) deadline = iso;
      else eventTime = iso;
    }
  }

  const excerpts: InterviewItem["excerpts"] = [];
  if (company) excerpts.push({ field: "company", text: company, order: excerpts.length });
  if (role) excerpts.push({ field: "role", text: role, order: excerpts.length });
  if (dateLineMatch?.[0]) excerpts.push({ field: deadline ? "deadline" : "eventTime", text: dateLineMatch[0].trim(), order: excerpts.length });

  const status = eventTime ? "Scheduled" : "Pending";
  const missingFlags = recomputeFlags({ company, role, eventTime, deadline, selectedLink });
  const nowIso = new Date().toISOString();

  return {
    id: nextId,
    company,
    role,
    channel,
    type,
    status,
    eventTime,
    deadline,
    selectedLink,
    missingFlags,
    fieldSources: {
      ...(company ? { company: "parsed" } : {}),
      ...(role ? { role: "parsed" } : {}),
      ...(eventTime ? { eventTime: "parsed" } : {}),
      ...(deadline ? { deadline: "parsed" } : {}),
      ...(selectedLink ? { selectedLink: "parsed" } : {}),
      ...(channel ? { channel: chosenChannel ? "user" : "parsed" } : {}),
      type: "parsed",
    },
    linkCandidates,
    excerpts,
    rawInvite: text,
    prepNote: "",
    reminderStrip: computeDemoReminderStrip(
      eventTime,
      deadline,
      status,
      settings.remindersEnabled,
      settings.reminderHoursBefore,
      false,
    ),
    reminderDismissed: false,
    importReason: "Parsed live in Demo mode from pasted text",
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

interface DemoContextValue {
  isDemo: boolean;
  enterDemo: () => void;
  exitDemo: () => void;
  items: InterviewItem[];
  settings: AppSettings;
  createItemFromPaste: (rawInvite: string, channel?: string | null) => InterviewItem;
  updateItem: (id: number, patch: InterviewItemUpdate) => InterviewItem | null;
  deleteItem: (id: number) => void;
  updateSettings: (patch: AppSettingsUpdate) => AppSettings;
  resetDemoData: () => void;
  exportDemoData: () => { exportedAt: string; items: InterviewItem[]; settings: AppSettings };
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [isDemo, setIsDemo] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("demo") === "1") {
        sessionStorage.setItem(DEMO_STORAGE_KEY, "1");
        return true;
      }
      return sessionStorage.getItem(DEMO_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => makeInitialSettings());
  const [items, setItems] = useState<InterviewItem[]>(() => makeInitialDemoItems(makeInitialSettings()));
  const [nextId, setNextId] = useState(2000);

  const enterDemo = useCallback(() => {
    try {
      sessionStorage.setItem(DEMO_STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setIsDemo(true);
  }, []);

  const exitDemo = useCallback(() => {
    try {
      sessionStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setIsDemo(false);
  }, []);

  const createItemFromPaste = useCallback(
    (rawInvite: string, channel?: string | null) => {
      const id = nextId;
      setNextId((n) => n + 1);
      const created = parseDemoInvite(rawInvite, channel, id, settings);
      setItems((prev) => [created, ...prev]);
      return created;
    },
    [nextId, settings],
  );

  const updateItem = useCallback(
    (id: number, patch: InterviewItemUpdate) => {
      let updatedItem: InterviewItem | null = null;
      setItems((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          const nextCompany = patch.company !== undefined ? patch.company : it.company;
          const nextRole = patch.role !== undefined ? patch.role : it.role;
          const nextEventTime = patch.eventTime !== undefined ? patch.eventTime : it.eventTime;
          const nextDeadline = patch.deadline !== undefined ? patch.deadline : it.deadline;
          const nextLink = patch.selectedLink !== undefined ? patch.selectedLink : it.selectedLink;
          const nextStatus = patch.status !== undefined ? patch.status : it.status;
          const nextChannel = patch.channel !== undefined ? patch.channel : it.channel;
          const nextType = patch.type !== undefined ? patch.type : it.type;
          const nextPrepNote = patch.prepNote !== undefined ? patch.prepNote : it.prepNote;
          const nextDismissed =
            patch.dismissReminder === true
              ? true
              : patch.dismissReminder === false || patch.eventTime !== undefined || patch.deadline !== undefined
                ? false
                : it.reminderDismissed;

          const nextSources = { ...it.fieldSources };
          if (patch.company !== undefined) nextSources.company = "user";
          if (patch.role !== undefined) nextSources.role = "user";
          if (patch.eventTime !== undefined) nextSources.eventTime = "user";
          if (patch.deadline !== undefined) nextSources.deadline = "user";
          if (patch.selectedLink !== undefined) nextSources.selectedLink = "user";
          if (patch.status !== undefined) nextSources.status = "user";
          if (patch.channel !== undefined) nextSources.channel = "user";
          if (patch.type !== undefined) nextSources.type = "user";

          updatedItem = {
            ...it,
            company: nextCompany,
            role: nextRole,
            eventTime: nextEventTime,
            deadline: nextDeadline,
            selectedLink: nextLink,
            status: nextStatus,
            channel: nextChannel,
            type: nextType,
            prepNote: nextPrepNote,
            reminderDismissed: nextDismissed,
            fieldSources: nextSources,
            missingFlags: recomputeFlags({
              company: nextCompany,
              role: nextRole,
              eventTime: nextEventTime,
              deadline: nextDeadline,
              selectedLink: nextLink,
            }),
            reminderStrip: computeDemoReminderStrip(
              nextEventTime,
              nextDeadline,
              nextStatus,
              settings.remindersEnabled,
              settings.reminderHoursBefore,
              nextDismissed,
            ),
            updatedAt: new Date().toISOString(),
          };
          return updatedItem;
        }),
      );
      return updatedItem;
    },
    [settings.remindersEnabled, settings.reminderHoursBefore],
  );

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const updateSettings = useCallback((patch: AppSettingsUpdate) => {
    let nextSettings = settings;
    setSettings((prev) => {
      nextSettings = { ...prev, ...patch };
      setItems((prevItems) =>
        prevItems.map((it) => ({
          ...it,
          reminderStrip: computeDemoReminderStrip(
            it.eventTime,
            it.deadline,
            it.status,
            nextSettings.remindersEnabled,
            nextSettings.reminderHoursBefore,
            it.reminderDismissed,
          ),
        })),
      );
      return nextSettings;
    });
    return nextSettings;
  }, [settings]);

  const resetDemoData = useCallback(() => {
    const fresh = makeInitialSettings();
    setSettings(fresh);
    setItems(makeInitialDemoItems(fresh));
  }, []);

  const exportDemoData = useCallback(
    () => ({
      exportedAt: new Date().toISOString(),
      items,
      settings,
    }),
    [items, settings],
  );

  const value = useMemo(
    () => ({
      isDemo,
      enterDemo,
      exitDemo,
      items,
      settings,
      createItemFromPaste,
      updateItem,
      deleteItem,
      updateSettings,
      resetDemoData,
      exportDemoData,
    }),
    [
      isDemo,
      enterDemo,
      exitDemo,
      items,
      settings,
      createItemFromPaste,
      updateItem,
      deleteItem,
      updateSettings,
      resetDemoData,
      exportDemoData,
    ],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
