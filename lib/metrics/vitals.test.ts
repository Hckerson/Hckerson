import { describe, expect, it } from "vitest";
import { VITAL_OVERFLOW_BUCKET } from "@/lib/metrics/constants";
import { bucketVital, vitalField, vitalFields } from "@/lib/metrics/vitals";

describe("bucketVital", () => {
    it("puts a value in the first bucket whose upper bound holds it", () => {
        expect(bucketVital("LCP", 2400)).toBe("2500");
        expect(bucketVital("LCP", 2500)).toBe("2500");
        expect(bucketVital("INP", 80)).toBe("100");
        expect(bucketVital("CLS", 0.06)).toBe("0.075");
    });

    it("clamps negatives to the lowest bucket and huge values to overflow", () => {
        expect(bucketVital("LCP", -5)).toBe("500");
        expect(bucketVital("LCP", 9_999_999)).toBe(VITAL_OVERFLOW_BUCKET);
        expect(bucketVital("CLS", 42)).toBe(VITAL_OVERFLOW_BUCKET);
    });
});

describe("vitalFields", () => {
    it("builds one field per reported vital, in a fixed order", () => {
        expect(vitalFields("/work", { CLS: 0.01, LCP: 1200 })).toEqual([
            vitalField("LCP", "/work", "1500"),
            vitalField("CLS", "/work", "0.025"),
        ]);
        expect(vitalField("INP", "/", "200")).toBe("INP|/|200");
    });
});
