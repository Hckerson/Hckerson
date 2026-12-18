import "server-only";
import rawResume from "@/lib/data/resume-data.json";
import rawMeta from "@/lib/data/resume-meta.json";
import type { ResumeData, ResumeLink, ResumeMeta } from "@/lib/types/resume";
import { publicResumeSchema, resumeMetaSchema } from "@/lib/validations/resume";

const PORTFOLIO_LINK_KEY = "portfolio";

const validatedResume = publicResumeSchema.parse(rawResume);
const validatedMeta = resumeMetaSchema.parse(rawMeta);

export const readResume = (): ResumeData => validatedResume;

export const readResumeMeta = (): ResumeMeta => validatedMeta;

export const publicProfiles = (
    resume: ResumeData = validatedResume,
): ResumeLink[] =>
    resume.contact.links.filter((link) => link.key !== PORTFOLIO_LINK_KEY);
