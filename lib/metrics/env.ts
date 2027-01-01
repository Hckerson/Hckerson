import "server-only";
import type { MetricsEnv, VitalsDigestEnv } from "@/lib/types/env";
import { metricsEnvSchema, vitalsDigestEnvSchema } from "@/lib/validations/env";

export const readMetricsEnv = (
    source: Record<string, string | undefined> = process.env,
): MetricsEnv | undefined => {
    const parsed = metricsEnvSchema.safeParse(source);
    return parsed.success ? parsed.data : undefined;
};

export const readVitalsDigestEnv = (
    source: Record<string, string | undefined> = process.env,
): VitalsDigestEnv | undefined => {
    const parsed = vitalsDigestEnvSchema.safeParse(source);
    return parsed.success ? parsed.data : undefined;
};
