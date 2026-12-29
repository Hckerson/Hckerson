import "server-only";
import { readAbout } from "@/lib/content/about";
import { publicProfiles, readResume } from "@/lib/resume/read-resume";
import { HEADSHOT } from "@/lib/site/constants";
import type { AboutView } from "@/lib/types/pages";

export const readAboutPage = (
    options: { rootDir?: string; includeDrafts?: boolean } = {},
): AboutView => {
    const about = readAbout(options);
    if (!about) {
        throw new Error("The about page needs a published content/about.md");
    }

    const resume = readResume();

    return {
        about,
        identity: { name: resume.name, title: resume.title },
        education: resume.education,
        profiles: publicProfiles(resume),
        location: resume.contact.location,
        headshot: { ...HEADSHOT, alt: resume.name },
    };
};
