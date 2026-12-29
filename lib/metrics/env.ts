import "server-only";
import type { MetricsEnv } from "@/lib/types/env";
import { metricsEnvSchema } from "@/lib/validations/env";

export const readMetricsEnv = (
    source: Record<string, string | undefined> = process.env,
): MetricsEnv | undefined => {
    const parsed = metricsEnvSchema.safeParse(source);
    return parsed.success ? parsed.data : undefined;
};
