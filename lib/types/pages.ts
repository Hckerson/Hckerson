import type { AvailabilityView } from "@/lib/content/availability";
import type { ENQUIRY_FIELDS } from "@/lib/site/constants";
import type { EnquiryKind } from "@/lib/types/enquiry";
import type {
    AboutDoc,
    ApproachItem,
    CaseStudy,
    CaseStudySummary,
    PostSummary,
} from "@/lib/types/content";
import type {
    ResumeEducation,
    ResumeExperience,
    ResumeLink,
    ResumeProject,
    ResumeSkillGroup,
} from "@/lib/types/resume";

export type ResumeEntry =
    | { kind: "experience"; entry: ResumeExperience }
    | { kind: "project"; entry: ResumeProject };

export type Identity = { name: string; title: string };

export type HomeStat = { label: string; value: string; suffix?: string; evidence: string };

export type HomeView = {
    identity: Identity;
    lead: string;
    email: string;
    location: string;
    stats: readonly HomeStat[];
    caseStudies: CaseStudySummary[];
    approach: readonly ApproachItem[];
    availability: AvailabilityView;
    experience: ResumeExperience[];
    education: ResumeEducation;
    stack: ResumeSkillGroup[];
    latestPosts: PostSummary[];
};

export type WorkCard = Pick<
    CaseStudySummary,
    | "slug"
    | "name"
    | "organisation"
    | "engagement"
    | "period"
    | "status"
    | "summary"
    | "domains"
>;

export type WorkView = {
    studies: WorkCard[];
    approach: readonly ApproachItem[];
    availability: AvailabilityView;
    experience: ResumeExperience[];
    education: ResumeEducation;
    stack: ResumeSkillGroup[];
    profiles: ResumeLink[];
    email: string;
    hasPosts: boolean;
};

export type CaseStudyView = {
    study: CaseStudy;
    related: CaseStudySummary[];
    relatedPosts: PostSummary[];
    resumeEntry: ResumeEntry | undefined;
};

export type Headshot = {
    src: string;
    width: number;
    height: number;
    alt: string;
};

export type AboutView = {
    about: AboutDoc;
    identity: Identity;
    education: ResumeEducation;
    profiles: ResumeLink[];
    location: string;
    headshot: Headshot;
};

export type ContactView = {
    identity: Identity;
    email: string;
    location: string;
    availability: AvailabilityView;
    kinds: readonly EnquiryKind[];
    fields: typeof ENQUIRY_FIELDS;
    formToken: string;
};
