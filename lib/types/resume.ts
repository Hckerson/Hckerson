import type { z } from "zod";
import type {
    publicResumeSchema,
    resumeBulletSchema,
    resumeContactSchema,
    resumeEducationSchema,
    resumeExperienceSchema,
    resumeLinkSchema,
    resumeMetaSchema,
    resumeProjectSchema,
    resumeSkillGroupSchema,
} from "@/lib/validations/resume";

export type ResumeData = z.infer<typeof publicResumeSchema>;
export type ResumeMeta = z.infer<typeof resumeMetaSchema>;
export type ResumeContact = z.infer<typeof resumeContactSchema>;
export type ResumeLink = z.infer<typeof resumeLinkSchema>;
export type ResumeEducation = z.infer<typeof resumeEducationSchema>;
export type ResumeExperience = z.infer<typeof resumeExperienceSchema>;
export type ResumeProject = z.infer<typeof resumeProjectSchema>;
export type ResumeBullet = z.infer<typeof resumeBulletSchema>;
export type ResumeSkillGroup = z.infer<typeof resumeSkillGroupSchema>;

export type EmphasisSegment = {
    type: "text" | "bold" | "code";
    value: string;
};
