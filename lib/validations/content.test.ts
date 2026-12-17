import { describe, expect, it } from "vitest";
import { availability } from "@/lib/data/availability";
import { availabilitySchema } from "@/lib/validations/content";

const entry = {
    kind: "internship",
    from: "2027-07",
    until: "2027-12",
    arrangement: ["remote"],
};

describe("availabilitySchema", () => {
    it("accepts the current record", () => {
        expect(availabilitySchema.safeParse(availability).success).toBe(true);
    });

    it("accepts now and open to enquiries", () => {
        const record = {
            openTo: [
                { kind: "gig", from: "now", arrangement: ["remote"] },
                {
                    kind: "job",
                    from: "open to enquiries",
                    arrangement: ["hybrid"],
                },
            ],
            updated: "2026-12-17",
        };
        expect(availabilitySchema.safeParse(record).success).toBe(true);
    });

    it("rejects an until before from", () => {
        const record = {
            openTo: [{ ...entry, until: "2027-01" }],
            updated: "2026-12-17",
        };
        expect(availabilitySchema.safeParse(record).success).toBe(false);
    });

    it("rejects a kind listed twice", () => {
        const record = { openTo: [entry, entry], updated: "2026-12-17" };
        expect(availabilitySchema.safeParse(record).success).toBe(false);
    });

    it("rejects an entry with no arrangement", () => {
        const record = {
            openTo: [{ ...entry, arrangement: [] }],
            updated: "2026-12-17",
        };
        expect(availabilitySchema.safeParse(record).success).toBe(false);
    });

    it("rejects a malformed date", () => {
        const record = {
            openTo: [{ ...entry, from: "July 2027" }],
            updated: "2026-12-17",
        };
        expect(availabilitySchema.safeParse(record).success).toBe(false);
    });
});
