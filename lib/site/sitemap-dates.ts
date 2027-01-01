import {
    ABOUT_ROUTE,
    CONTACT_ROUTE,
    HOME_ROUTE,
    RESUME_ROUTE,
    WRITING_ROUTE,
} from "@/lib/constants";

export type SitemapDateSources = {
    availabilityUpdated: string;
    resumeSynced: string;
    aboutUpdated: string | undefined;
    postDates: string[];
};

const latest = (dates: (string | undefined)[]): string | undefined =>
    dates.filter((date): date is string => Boolean(date)).sort().at(-1);

export const sitemapDates = ({
    availabilityUpdated,
    resumeSynced,
    aboutUpdated,
    postDates,
}: SitemapDateSources): Record<string, string | undefined> => {
    const writing = latest(postDates);
    return {
        [HOME_ROUTE]: latest([availabilityUpdated, resumeSynced, aboutUpdated, writing]),
        [WRITING_ROUTE]: writing,
        [RESUME_ROUTE]: resumeSynced,
        [ABOUT_ROUTE]: aboutUpdated,
        [CONTACT_ROUTE]: availabilityUpdated,
    };
};
