import { z } from "zod";

export const enquiryEnvSchema = z.object({
    POSTMARK_SERVER_TOKEN: z.string().min(1),
    ENQUIRY_TO_EMAIL: z.email(),
    ENQUIRY_FROM_EMAIL: z.email(),
    ENQUIRY_TOKEN_SECRET: z.string().min(32),
    ENQUIRY_IP_SECRET: z.string().min(32),
    UPSTASH_REDIS_REST_URL: z.url(),
    UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
});

export const cronEnvSchema = z.object({
    CRON_SECRET: z.string().min(16),
});

export const vitalsDigestEnvSchema = enquiryEnvSchema.pick({
    POSTMARK_SERVER_TOKEN: true,
    ENQUIRY_TO_EMAIL: true,
    ENQUIRY_FROM_EMAIL: true,
    UPSTASH_REDIS_REST_URL: true,
    UPSTASH_REDIS_REST_TOKEN: true,
});

export const metricsEnvSchema = enquiryEnvSchema.pick({
    UPSTASH_REDIS_REST_URL: true,
    UPSTASH_REDIS_REST_TOKEN: true,
});
