import type { IconName } from "@/lib/types/brand";

export const HOME_COPY = {
    name: "Emmanuel Aderibigbe",
    role: "Full-stack software engineer",
    headshot: "/brand/headshot.png",
    experienceHeading: "Experience",
    overview: "Overview",
    hire: "Hire me",
    work: "Selected work",
    allWork: "All work",
    experience: "Experience",
    experienceColumns: ["Dates", "Where", "Role"],
    experienceTableLabel: "Experience and education table",
    availability: "Availability",
    availabilityCurrent: "Current",
    enquiry: "Start an enquiry",
    stack: "Stack",
    approach: "How I work",
    writing: "Writing",
    readCaseStudy: "Read case study",
    openNow: "Open to contract work",
} as const;

export const AVAILABILITY_KIND_LABELS = {
    contract: "Contract work",
    gig: "Gig work",
    internship: "Internship",
    "paid-programme": "Paid programmes",
    job: "Full-time role",
} as const;

export const MONTH_LABELS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export const RAIL_ICONS = {
    "/": "home",
    "/work": "work",
    "/writing": "writing",
    "/resume": "resume",
    "/about": "about",
    "/contact": "contact",
} as const satisfies Record<string, IconName>;

export const WORK_LOGOS: Partial<Record<string, string>> = {
    vouchmark: "/brand/work/vouchmark.svg",
    tekcify: "/brand/work/tekcify.svg",
    keyhold: "/brand/work/keyhold.svg",
};
