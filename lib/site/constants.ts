import {
    ABOUT_ROUTE,
    CONTACT_ROUTE,
    HOME_ROUTE,
    RESUME_ROUTE,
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
} as const;

export const COPY_FEEDBACK_MS = 2000;
