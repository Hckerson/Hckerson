export const SITE_NAME = "Hckerson";

export const SITE_DESCRIPTION =
    "The portfolio of a full-stack engineer: work, writing, resume and a way to get in touch.";

export const SITE_TITLE_TEMPLATE = `%s | ${SITE_NAME}`;

export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3210";

export const HOME_ROUTE = "/";
export const ABOUT_ROUTE = "/about";
export const WORK_ROUTE = "/work";
export const WRITING_ROUTE = "/writing";
export const RESUME_ROUTE = "/resume";
export const CONTACT_ROUTE = "/contact";
export const RESUME_PDF_ROUTE = "/resume.pdf";
export const BEACON_ROUTE = "/api/beacon";
export const RESUME_DOWNLOAD_NAME = "Aderibigbe-Emmanuel-Resume.pdf";
export const FEED_ROUTE = "/writing/feed.xml";
export const SITEMAP_ROUTE = "/sitemap.xml";

export const caseStudyRoute = (slug: string) => `${WORK_ROUTE}/${slug}`;
export const postRoute = (slug: string) => `${WRITING_ROUTE}/${slug}`;

export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export const INVALID_REQUEST = "The request body is invalid";

export const REQUEST_FAILED = "The request could not be completed";
