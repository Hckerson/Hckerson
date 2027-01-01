import type { z } from "zod";
import type { cronEnvSchema, enquiryEnvSchema, metricsEnvSchema, vitalsDigestEnvSchema } from "@/lib/validations/env";

export type EnquiryEnv = z.infer<typeof enquiryEnvSchema>;

export type CronEnv = z.infer<typeof cronEnvSchema>;

export type MetricsEnv = z.infer<typeof metricsEnvSchema>;

export type VitalsDigestEnv = z.infer<typeof vitalsDigestEnvSchema>;
