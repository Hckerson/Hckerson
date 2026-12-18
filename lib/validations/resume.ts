import { z } from "zod";

export const resumeLinkSchema = z.strictObject({
    key: z.string().min(1),
    label_v00: z.string().min(1),
    label_v01: z.string().min(1),
    url: z.url(),
});

export const resumeContactSchema = z.strictObject({
    location: z.string().min(1),
    email: z.email(),
    links: z.array(resumeLinkSchema).min(1),
});

export const resumeRegisterSchema = z.strictObject({
    v00: z.string().min(1),
    v01: z.string().min(1),
});

export const resumeBulletSchema = z.strictObject({
    id: z.string().min(1),
    v00: z.string().min(1),
    v01: z.string().min(1),
});

export const resumeEducationSchema = z.strictObject({
    degree: z.string().min(1),
    school: z.string().min(1),
    abbrev: z.string().min(1),
    city: z.string().min(1),
    country: z.string().min(1),
    dates: z.string().min(1),
    cgpa: z.string().min(1),
    coursework: z.string().min(1),
});

export const resumeExperienceSchema = z.strictObject({
    role: z.string().min(1),
    org: z.string().min(1),
    dates: z.string().min(1),
    arrangement: z.string().min(1),
    note: z.string().min(1),
    bullets: z.array(resumeBulletSchema).min(1),
});

export const resumeProjectSchema = z.strictObject({
    name: z.string().min(1),
    tagline: z.string().min(1),
    year: z.string().min(1),
    stack: z.string().min(1),
    bullets: z.array(resumeBulletSchema).min(1),
});

export const resumeSkillGroupSchema = z.strictObject({
    k: z.string().min(1),
    v: z.array(z.string().min(1)).min(1),
});

export const publicResumeSchema = z.strictObject({
    name: z.string().min(1),
    name_caps: z.string().min(1),
    title: z.string().min(1),
    contact: resumeContactSchema,
    education: resumeEducationSchema,
    summary: resumeRegisterSchema,
    experience: z.array(resumeExperienceSchema).min(1),
    projects: z.array(resumeProjectSchema).min(1),
    skills_v00: z.array(resumeSkillGroupSchema).min(1),
    skills_v01: z.array(resumeSkillGroupSchema).min(1),
});

export const resumeMetaSchema = z.strictObject({
    syncedAt: z.string().min(1),
    pdfBytes: z.number().int().positive(),
    pdfSha256: z.string().regex(/^[a-f0-9]{64}$/),
    sourceSha256: z.string().regex(/^[a-f0-9]{64}$/),
});
