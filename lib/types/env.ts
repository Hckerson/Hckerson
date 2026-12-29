import type { z } from "zod";
import type { cronEnvSchema, enquiryEnvSchema, metricsEnvSchema } from "@/lib/validations/env";

export type EnquiryEnv = z.infer<typeof enquiryEnvSchema>;

export type CronEnv = z.infer<typeof cronEnvSchema>;

export type MetricsEnv = z.infer<typeof metricsEnvSchema>;
