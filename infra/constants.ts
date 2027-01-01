export const PROJECT_FRAMEWORK = "nextjs";

export const MARKER_PREFIX = "REPLACE_";

export const WRITE_ONLY_IMPORT_PREFIX = "write-only:";

export const WRITE_ONLY_PLACEHOLDER = "kept-in-vercel-never-sent-by-pulumi";

export const TRACING_SAMPLING_RULES = [
    { requestPath: "/api/beacon", rate: 0 },
    { requestPath: "/api", rate: 1 },
    { rate: 0.1 },
] as const;

export const CONFIG_VALUE_ENV_VARS = ["NEXT_PUBLIC_SITE_URL"] as const;

export const WRITE_ONLY_ENV_VARS = [
    "POSTMARK_SERVER_TOKEN",
    "ENQUIRY_TO_EMAIL",
    "ENQUIRY_FROM_EMAIL",
    "ENQUIRY_TOKEN_SECRET",
    "ENQUIRY_IP_SECRET",
    "CRON_SECRET",
] as const;
