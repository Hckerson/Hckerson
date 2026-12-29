import { describe, expect, it } from "vitest";
import {
    ENQUIRY_ERRORS,
    ENQUIRY_KINDS,
    ENQUIRY_LIMITS,
} from "@/lib/site/constants";
import { fieldErrors } from "@/lib/utils/field-errors";
import { enquirySchema } from "@/lib/validations/enquiry";

const valid = {
    name: "  Ada Lovelace ",
    email: " Ada.Lovelace@Example.COM ",
    kind: "contract",
    message: "  We need a payments engineer for a three-month contract.  ",
};

const errorsFor = (input: Record<string, unknown>) => {
    const result = enquirySchema.safeParse(input);
    if (result.success) throw new Error("expected the schema to reject");
    return fieldErrors(result.error);
};

describe("enquirySchema", () => {
    it("trims fields and lower-cases only the email domain", () => {
        expect(enquirySchema.parse(valid)).toEqual({
            name: "Ada Lovelace",
            email: "Ada.Lovelace@example.com",
            kind: "contract",
            message: "We need a payments engineer for a three-month contract.",
        });
    });

    it("accepts every availability kind plus other", () => {
        for (const kind of ENQUIRY_KINDS) {
            expect(enquirySchema.safeParse({ ...valid, kind }).success).toBe(
                true,
            );
        }
    });

    it("names every missing field with its own message", () => {
        expect(errorsFor({})).toEqual({
            name: ENQUIRY_ERRORS.name,
            email: ENQUIRY_ERRORS.email,
            kind: ENQUIRY_ERRORS.kind,
            message: ENQUIRY_ERRORS.messageTooShort,
        });
    });

    it("rejects blank names, bad emails and unknown kinds", () => {
        expect(
            errorsFor({ ...valid, name: "   ", email: "nope", kind: "x" }),
        ).toEqual({
            name: ENQUIRY_ERRORS.name,
            email: ENQUIRY_ERRORS.email,
            kind: ENQUIRY_ERRORS.kind,
        });
    });

    it("enforces the length limits from constants", () => {
        expect(
            errorsFor({
                ...valid,
                name: "a".repeat(ENQUIRY_LIMITS.nameMax + 1),
                email: `${"a".repeat(ENQUIRY_LIMITS.emailMax)}@example.com`,
                message: "a".repeat(ENQUIRY_LIMITS.messageMax + 1),
            }),
        ).toEqual({
            name: ENQUIRY_ERRORS.nameTooLong,
            email: ENQUIRY_ERRORS.email,
            message: ENQUIRY_ERRORS.messageTooLong,
        });
        expect(errorsFor({ ...valid, message: "too short" })).toEqual({
            message: ENQUIRY_ERRORS.messageTooShort,
        });
    });

    it("keeps whitespace inside the message", () => {
        const message = "Line one of the brief.\n\n    Indented line two.";
        expect(enquirySchema.parse({ ...valid, message }).message).toBe(
            message,
        );
    });
});
