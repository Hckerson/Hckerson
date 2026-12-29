export const AVAILABILITY_KINDS = [
    "job",
    "internship",
    "contract",
    "gig",
    "paid-programme",
] as const;

export const ARRANGEMENTS = ["remote", "relocation", "hybrid"] as const;

export const ENGAGEMENTS = ["employment", "freelance", "personal"] as const;

export const CASE_STUDY_DOMAINS = [
    "payments",
    "identity",
    "verification",
    "admin-systems",
    "testing-ci",
    "security",
    "marketplaces",
    "education",
] as const;

export const CASE_STUDY_STATUSES = ["live", "pre-launch", "retired"] as const;

export const POST_TOPICS = [
    ...CASE_STUDY_DOMAINS,
    "engineering-practice",
] as const;

export const AVAILABLE_NOW = "now";

export const OPEN_TO_ENQUIRIES = "open to enquiries";

export const PARTIAL_ISO_DATE =
    /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;

export const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const WORDS_PER_MINUTE = 200;

export const CONTENT_PATHS = {
    workDir: "content/work",
    writingDir: "content/writing",
    aboutFile: "content/about.md",
} as const;

export const HOME_LATEST_POSTS = 3;

export const RELATED_LIMIT = 3;
