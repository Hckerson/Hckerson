import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import type { CaseStudyMeta, PostMeta } from "@/lib/types/content";
import type { ResumeData } from "@/lib/types/resume";

type JsonLdNode = Record<string, unknown>;

const SCHEMA_CONTEXT = "https://schema.org";

const origin = () => SITE_URL.replace(/\/$/, "");

export const absoluteUrl = (path: string): string =>
    path.startsWith("/") ? `${origin()}${path}` : `${origin()}/${path}`;

export const serializeJsonLd = (data: JsonLdNode | JsonLdNode[]): string =>
    JSON.stringify(data).replace(/</g, "\\u003c");

export const personJsonLd = (
    resume: ResumeData,
    profileUrls: string[],
): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "Person",
    name: resume.name,
    alternateName: SITE_NAME,
    jobTitle: resume.title,
    url: origin(),
    email: `mailto:${resume.contact.email}`,
    address: {
        "@type": "PostalAddress",
        addressLocality: "Lagos",
        addressCountry: "NG",
    },
    alumniOf: {
        "@type": "CollegeOrUniversity",
        name: resume.education.school,
    },
    sameAs: profileUrls,
});

export const websiteJsonLd = (): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "WebSite",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: origin(),
});

export const profilePageJsonLd = (
    resume: ResumeData,
    profileUrls: string[],
): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "ProfilePage",
    mainEntity: personJsonLd(resume, profileUrls),
});

export const collectionPageJsonLd = (
    name: string,
    description: string,
    path: string,
): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "CollectionPage",
    name,
    description,
    url: absoluteUrl(path),
});

export const creativeWorkJsonLd = (
    study: CaseStudyMeta,
    authorName: string,
    path: string,
): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "CreativeWork",
    name: study.name,
    description: study.summary,
    url: absoluteUrl(path),
    keywords: study.domains.join(", "),
    author: { "@type": "Person", name: authorName, url: origin() },
});

export const blogJsonLd = (description: string, path: string): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "Blog",
    name: `${SITE_NAME} Writing`,
    description,
    url: absoluteUrl(path),
});

export const blogPostingJsonLd = (
    post: PostMeta,
    authorName: string,
    path: string,
): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.publishedAt,
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    url: absoluteUrl(path),
    keywords: post.topics.join(", "),
    author: { "@type": "Person", name: authorName, url: origin() },
});

export const contactPageJsonLd = (
    description: string,
    path: string,
): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "ContactPage",
    name: `Contact ${SITE_NAME}`,
    description,
    url: absoluteUrl(path),
});

export const breadcrumbJsonLd = (
    items: { name: string; path: string }[],
): JsonLdNode => ({
    "@context": SCHEMA_CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absoluteUrl(item.path),
    })),
});
