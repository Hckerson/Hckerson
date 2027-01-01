import "server-only";
import { readAvailability } from "@/lib/content/availability";
import { readAllCaseStudies } from "@/lib/content/case-studies";
import type { ReadOptions } from "@/lib/content/case-studies";
import { HOME_LATEST_POSTS } from "@/lib/content/constants";
import { readAllPosts } from "@/lib/content/posts";
import { toCaseStudySummary, toPostSummary } from "@/lib/content/summaries";
import { readAbout } from "@/lib/content/about";
import { APPROACH_ITEMS } from "@/lib/data/approach";
import { HOME_CASE_STUDY_SLUGS, HOME_STATS } from "@/lib/data/home";
import { decodeEntities } from "@/lib/resume/emphasis";
import { readResume } from "@/lib/resume/read-resume";
import type { HomeView } from "@/lib/types/pages";

export const readHome = (options: ReadOptions = {}): HomeView => {
    const studies = readAllCaseStudies(options);
    const resume = readResume();
    const { name, title } = resume;

    const caseStudies = HOME_CASE_STUDY_SLUGS.map((slug) => {
        const study = studies.find((candidate) => candidate.slug === slug);
        if (!study) {
            throw new Error(
                `Home case study "${slug}" is missing or still a draft (lib/data/home.ts)`,
            );
        }
        return toCaseStudySummary(study);
    });

    return {
        identity: { name, title },
        lead: readAbout(options)?.summary ?? decodeEntities(resume.summary.v01),
        email: resume.contact.email,
        location: resume.contact.location,
        stats: HOME_STATS,
        caseStudies,
        approach: APPROACH_ITEMS,
        availability: readAvailability(),
        experience: resume.experience,
        education: resume.education,
        stack: resume.skills_v01.map((group) => ({
            k: decodeEntities(group.k),
            v: group.v.map(decodeEntities),
        })),
        latestPosts: readAllPosts(options)
            .slice(0, HOME_LATEST_POSTS)
            .map(toPostSummary),
    };
};
