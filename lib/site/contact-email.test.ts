import { describe, expect, it } from "vitest";
import resume from "@/lib/data/resume-data.json";
import { CONTACT_EMAIL } from "@/lib/site/status-constants";

describe("CONTACT_EMAIL", () => {
    it("matches the resume's contact email", () => {
        expect(CONTACT_EMAIL).toBe(resume.contact.email);
    });
});
