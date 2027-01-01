import type {
    CaseStudyDomain,
    CaseStudyEngagement,
    CaseStudyStatus,
} from "@/lib/types/content";

export const WORK_COPY = {
    headline:
        "Emmanuel Aderibigbe, a full-stack engineer building money-safe systems.",
    filterLabel: "Filter case studies by domain",
    filterAll: "All",
    gallery: "Case studies",
    showing: (count: number) =>
        `Showing ${count} case ${count === 1 ? "study" : "studies"}`,
    links: "Elsewhere",
    writingEmpty: "Writing: no posts yet",
    writing: "Writing",
    email: "Email",
    hireHeading: "Hiring",
    hireLead:
        "Have a project like one of these? Start a conversation, or email me directly.",
} as const;

export const ENGAGEMENT_LABELS = {
    employment: "Employment",
    freelance: "Freelance",
    personal: "Personal project",
} as const satisfies Record<CaseStudyEngagement, string>;

export const STATUS_LABELS = {
    live: "Live",
    "pre-launch": "Pre-launch",
    retired: "Retired",
} as const satisfies Record<CaseStudyStatus, string>;

export const WORK_FILTERS = [
    "payments",
    "identity",
    "verification",
    "testing-ci",
] as const satisfies readonly CaseStudyDomain[];

export const DOMAIN_LABELS = {
    payments: "Payments",
    identity: "Identity",
    verification: "Verification",
    "admin-systems": "Admin systems",
    "testing-ci": "Testing & CI",
    security: "Security",
    marketplaces: "Marketplaces",
    education: "Education",
} as const satisfies Record<CaseStudyDomain, string>;

export const WORK_RINGS_SCALE = 0.5;
