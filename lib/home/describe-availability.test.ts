import { describe, expect, it } from "vitest";
import { describeAvailability, formatDay } from "@/lib/home/describe-availability";

describe("describeAvailability", () => {
    it("describes work open now", () => {
        expect(
            describeAvailability({ kind: "contract", from: "now", arrangement: ["remote"], terms: "part-time" }),
        ).toEqual({ title: "Contract work", detail: "Open now · remote · part-time" });
    });

    it("formats a dated range", () => {
        expect(
            describeAvailability({ kind: "internship", from: "2027-07", until: "2027-12", arrangement: ["relocation", "remote"] }).detail,
        ).toBe("Jul 2027 – Dec 2027 · relocation or remote");
    });

    it("formats a year-only start", () => {
        expect(
            describeAvailability({ kind: "job", from: "2028", arrangement: ["remote"] }).detail,
        ).toBe("From 2028 · remote");
    });
});

describe("formatDay", () => {
    it("writes a full date as day, short month and year", () => {
        expect(formatDay("2026-12-10")).toBe("10 Dec 2026");
        expect(formatDay("2027-01-05")).toBe("5 Jan 2027");
    });

    it("returns a partial date unchanged", () => {
        expect(formatDay("2027-07")).toBe("2027-07");
    });
});
