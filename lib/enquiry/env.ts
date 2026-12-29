import "server-only";
import type { CronEnv, EnquiryEnv } from "@/lib/types/env";
import { cronEnvSchema, enquiryEnvSchema } from "@/lib/validations/env";

export const readEnquiryEnv = (
    source: Record<string, string | undefined> = process.env,
): EnquiryEnv | undefined => {
    const parsed = enquiryEnvSchema.safeParse(source);
    return parsed.success ? parsed.data : undefined;
};

export const readCronEnv = (
    source: Record<string, string | undefined> = process.env,
): CronEnv | undefined => {
    const parsed = cronEnvSchema.safeParse(source);
    return parsed.success ? parsed.data : undefined;
};
