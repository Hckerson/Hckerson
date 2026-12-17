import type { Availability } from "@/lib/types/availability";
import { availabilitySchema } from "@/lib/validations/content";

export const availability: Availability = availabilitySchema.parse({
    openTo: [
        {
            kind: "contract",
            from: "now",
            arrangement: ["remote"],
            terms: "part-time alongside current roles",
        },
        {
            kind: "gig",
            from: "now",
            arrangement: ["remote"],
            terms: "part-time alongside current roles",
        },
        {
            kind: "internship",
            from: "2027-07",
            until: "2027-12",
            arrangement: ["relocation", "remote"],
            terms: "6-month mandatory internship",
        },
        {
            kind: "paid-programme",
            from: "2027",
            arrangement: ["remote", "relocation"],
            terms: "summer 2027 research and fellowship programmes",
        },
        {
            kind: "job",
            from: "2028",
            arrangement: ["remote", "relocation"],
            terms: "full-time, from graduation (expected 2028)",
        },
    ],
    updated: "2026-12-10",
});
