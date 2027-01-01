import type { z } from "zod";
import type {
    availabilityEntrySchema,
    availabilitySchema,
} from "@/lib/validations/content";

export type AvailabilityEntry = z.infer<typeof availabilityEntrySchema>;

export type Availability = z.infer<typeof availabilitySchema>;

export type AvailabilityLine = { title: string; detail: string };
