import "server-only";
import { publicProfiles, readResume } from "@/lib/resume/read-resume";
import { profilePageJsonLd, websiteJsonLd } from "@/lib/utils/structured-data";

export const homeJsonLd = (): Record<string, unknown>[] => {
    const resume = readResume();
    const profileUrls = publicProfiles(resume).map((link) => link.url);
    return [websiteJsonLd(), profilePageJsonLd(resume, profileUrls)];
};
