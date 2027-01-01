import { AVAILABILITY_KINDS } from "@/lib/content/constants";
import {
    ABOUT_ROUTE,
    CONTACT_ROUTE,
    HOME_ROUTE,
    RESUME_ROUTE,
    SITE_NAME,
    WORK_ROUTE,
    WRITING_ROUTE,
} from "@/lib/constants";

export const SITE_NAV = [
    { href: HOME_ROUTE, label: "Home", priority: 1 },
    { href: WORK_ROUTE, label: "Work", priority: 0.9 },
    { href: WRITING_ROUTE, label: "Writing", priority: 0.7 },
    { href: RESUME_ROUTE, label: "Resume", priority: 0.9 },
    { href: ABOUT_ROUTE, label: "About", priority: 0.8 },
    { href: CONTACT_ROUTE, label: "Contact", priority: 0.8 },
] as const;

export const SITE_LABELS = {
    skipToContent: "Skip to content",
    siteNavName: "Site",
    lightTheme: "Light theme",
    hireCallAction: "Start a conversation",
    availabilityHeading: "Availability",
    openToEnquiries: "Open to enquiries",
    copyEmail: "Copy email",
    copyLink: "Copy link",
    copied: "Copied",
    downloadResume: "Download resume",
    printResume: "Print",
    sendEnquiry: "Send enquiry",
    tryAgain: "Try again",
    rssFeed: "RSS feed",
} as const;

export const ENQUIRY_LIMITS = {
    nameMax: 100,
    emailMax: 254,
    messageMin: 20,
    messageMax: 5000,
    rateLimitPerWindow: 5,
    rateWindowMs: 3_600_000,
    duplicateWindowMs: 600_000,
    minFillMs: 3000,
    suspectDailyCap: 3,
    suspectRetentionMs: 604_800_000,
    digestRunMarkMs: 172_800_000,
} as const;

export const COPY_FEEDBACK_MS = 2000;

export const ENQUIRY_KINDS = [...AVAILABILITY_KINDS, "other"] as const;

export const ENQUIRY_ERRORS = {
    name: "Enter your name",
    nameTooLong: `Keep your name under ${ENQUIRY_LIMITS.nameMax} characters`,
    email: "Enter an email address the owner can reply to",
    kind: "Choose the kind of work",
    messageTooShort: `Tell the owner a little more (at least ${ENQUIRY_LIMITS.messageMin} characters)`,
    messageTooLong: `Keep it under ${ENQUIRY_LIMITS.messageMax.toLocaleString("en")} characters`,
} as const;

export const FEED_COPY = {
    title: `${SITE_NAME} writing`,
    description:
        "Writing by a full-stack engineer on payments, identity, verification and engineering practice.",
    language: "en",
} as const;

export const HEADSHOT = {
    src: "/images/headshot.jpg",
    width: 600,
    height: 750,
} as const;

export const ROUTE_META = {
    work: {
        title: "Work",
        description:
            "Case studies in payments, identity, verification and admin systems: the problem, the decisions, what broke and the outcome.",
    },
    writing: {
        title: "Writing",
        description:
            "Writing on payments, identity, verification and engineering practice.",
    },
    resume: {
        title: "Resume",
        description:
            "Resume of a full-stack software engineer, readable on the page and downloadable as a PDF.",
    },
    about: {
        title: "About",
        description:
            "Background, education and working approach of a full-stack software engineer in Lagos.",
    },
    contact: {
        title: "Contact",
        description:
            "Availability and a direct way to start a conversation about paid work.",
    },
} as const;

export const OG_LOCALE = "en_GB";

export const ENQUIRY_STATUSES = [
    "idle",
    "sent",
    "field-error",
    "rate-limited",
    "delivery-failed",
] as const;

export const ENQUIRY_FIELDS = {
    honeypot: "website",
    token: "formToken",
    fromCaseStudy: "fromCaseStudy",
} as const;

export const ENQUIRY_STORE_KEYS = {
    rateLimitPrefix: "enq:rl",
    duplicatePrefix: "enq:dup",
    suspectCountPrefix: "enq:suspect:count",
    suspectQueue: "enq:suspect:held",
    digestRunPrefix: "enq:digest:run",
    vitalsDigestRunPrefix: "m:vitals-digest:run",
    metricPrefix: "m",
} as const;

export const ENQUIRY_EMAIL_COPY = {
    subjectPrefix: "Hiring enquiry",
    suspectLabel: "[suspect]",
    digestSubject: "Suspect enquiries held for review",
    kindLabel: "Kind of work",
    fromLabel: "From",
    referenceLabel: "Reference",
    caseStudyLabel: "Came from a case study",
    suspectReasonLabel: "Flagged because",
} as const;

export const POSTMARK_API_URL = "https://api.postmarkapp.com/email";

export const POSTMARK_STREAM = "outbound";

export const SUSPECT_REASONS = ["honeypot", "too-fast", "bad-token"] as const;

export const BEACON_METRICS = ["visit", "case-study-visit", "proof-visit"] as const;

export const SERVER_METRICS = [
    "resume-download",
    "enquiry-sent",
    "enquiry-suspect-sent",
    "enquiry-suspect-held",
    "enquiry-from-case-study",
] as const;

export const METRIC_LIMITS = {
    beaconDailyCap: 2000,
    beaconBodyMax: 400,
    retentionMs: 34_560_000_000,
} as const;

export const VITALS_DIGEST = {
    windowDays: 7,
    minSamples: 20,
    runMarkMs: 172_800_000,
    tag: "vitals-digest",
} as const;

export const BOT_USER_AGENT_MARKERS = [
    "bot",
    "crawl",
    "spider",
    "slurp",
    "preview",
    "facebookexternalhit",
    "embedly",
    "whatsapp",
    "telegram",
    "discord",
    "slack",
    "headless",
    "lighthouse",
    "curl",
    "wget",
    "python",
    "go-http-client",
] as const;
