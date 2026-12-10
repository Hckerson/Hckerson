export const SITE_NAME = "Hckerson";

export const SITE_DESCRIPTION =
    "The portfolio of a full-stack engineer: work, writing, resume and a way to get in touch.";

export const SITE_TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3210";

export const HOME_ROUTE = "/";

export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export const INVALID_REQUEST = "The request body is invalid";

export const REQUEST_FAILED = "The request could not be completed";
