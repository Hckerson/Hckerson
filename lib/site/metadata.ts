import type { Metadata } from "next";
import {
    ABOUT_ROUTE,
    CONTACT_ROUTE,
    FEED_ROUTE,
    HOME_ROUTE,
    RESUME_ROUTE,
    SITE_DESCRIPTION,
    SITE_NAME,
    WORK_ROUTE,
    WRITING_ROUTE,
    caseStudyRoute,
    postRoute,
} from "@/lib/constants";
import { FEED_COPY, OG_LOCALE, ROUTE_META } from "@/lib/site/constants";
import type { CaseStudyMeta, PostMeta } from "@/lib/types/content";

type PageMetaInput = {
    title?: string;
    description: string;
    path: string;
    type?: "website" | "article" | "profile";
    publishedTime?: string;
    modifiedTime?: string;
};

export const pageMetadata = ({
    title,
    description,
    path,
    type = "website",
    publishedTime,
    modifiedTime,
}: PageMetaInput): Metadata => ({
    ...(title ? { title } : {}),
    description,
    alternates: {
        canonical: path,
        types: { "application/rss+xml": [{ url: FEED_ROUTE, title: FEED_COPY.title }] },
    },
    openGraph: {
        ...(title ? { title } : {}),
        description,
        url: path,
        siteName: SITE_NAME,
        locale: OG_LOCALE,
        type,
        ...(publishedTime ? { publishedTime } : {}),
        ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image" },
});

export const homeMetadata = (): Metadata =>
    pageMetadata({ description: SITE_DESCRIPTION, path: HOME_ROUTE });

export const workMetadata = (): Metadata =>
    pageMetadata({ ...ROUTE_META.work, path: WORK_ROUTE });

export const writingMetadata = (): Metadata =>
    pageMetadata({ ...ROUTE_META.writing, path: WRITING_ROUTE });

export const resumeMetadata = (): Metadata =>
    pageMetadata({ ...ROUTE_META.resume, path: RESUME_ROUTE });

export const aboutMetadata = (): Metadata =>
    pageMetadata({ ...ROUTE_META.about, path: ABOUT_ROUTE, type: "profile" });

export const contactMetadata = (): Metadata =>
    pageMetadata({ ...ROUTE_META.contact, path: CONTACT_ROUTE });

export const caseStudyMetadata = (study: CaseStudyMeta): Metadata =>
    pageMetadata({
        title: study.name,
        description: study.summary,
        path: caseStudyRoute(study.slug),
        type: "article",
    });

export const postMetadata = (post: PostMeta): Metadata =>
    pageMetadata({
        title: post.title,
        description: post.summary,
        path: postRoute(post.slug),
        type: "article",
        publishedTime: post.publishedAt,
        ...(post.updatedAt ? { modifiedTime: post.updatedAt } : {}),
    });

export const noIndexMetadata: Metadata = {
    robots: { index: false, follow: true },
};
