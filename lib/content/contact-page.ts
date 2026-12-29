import "server-only";
import { readAvailability } from "@/lib/content/availability";
import { issueFormToken } from "@/lib/enquiry/issue-token";
import { readResume } from "@/lib/resume/read-resume";
import { ENQUIRY_FIELDS, ENQUIRY_KINDS } from "@/lib/site/constants";
import type { ContactView } from "@/lib/types/pages";

export const readContactPage = async (now: number = Date.now()): Promise<ContactView> => {
    const resume = readResume();

    return {
        identity: { name: resume.name, title: resume.title },
        email: resume.contact.email,
        location: resume.contact.location,
        availability: readAvailability(),
        kinds: ENQUIRY_KINDS,
        fields: ENQUIRY_FIELDS,
        formToken: await issueFormToken(now),
    };
};
