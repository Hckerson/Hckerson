import "server-only";
import { readAvailability } from "@/lib/content/availability";
import type { ReadOptions } from "@/lib/content/case-studies";
import { readAllPosts } from "@/lib/content/posts";
import { readWorkIndex } from "@/lib/content/work";
import { APPROACH_ITEMS } from "@/lib/data/approach";
import { decodeEntities } from "@/lib/resume/emphasis";
import { publicProfiles, readResume } from "@/lib/resume/read-resume";
import type { WorkView } from "@/lib/types/pages";

export const readWorkPage = (options: ReadOptions = {}): WorkView => {
    const resume = readResume();

    return {
        studies: readWorkIndex(options).map(
            ({
                slug,
                name,
                organisation,
                engagement,
                period,
                status,
                summary,
                domains,
            }) => ({
                slug,
                name,
                organisation,
                engagement,
                period,
                status,
                summary,
                domains,
            }),
        ),
        approach: APPROACH_ITEMS,
        availability: readAvailability(),
        experience: resume.experience,
        education: resume.education,
        stack: resume.skills_v01.map((group) => ({
            k: decodeEntities(group.k),
            v: group.v.map(decodeEntities),
        })),
        profiles: publicProfiles(resume),
        email: resume.contact.email,
        hasPosts: readAllPosts(options).length > 0,
    };
};
