import { describe, expect, it } from "vitest";
import { publicProfiles, readResume } from "@/lib/resume/read-resume";
import {
    breadcrumbJsonLd,
    personJsonLd,
    serializeJsonLd,
} from "@/lib/utils/structured-data";

describe("structured-data", () => {
    it("escapes < characters to prevent script tag breakouts", () => {
        const serialized = serializeJsonLd({
            name: "</script><script>alert(1)</script>",
        });

        expect(serialized).not.toContain("</script>");
        expect(serialized).toContain("\\u003c/script>");
    });

    it("builds Person JSON-LD with sameAs profiles and no phone number", () => {
        const resume = readResume();
        const urls = publicProfiles(resume).map((link) => link.url);
        const node = personJsonLd(resume, urls);
        const json = serializeJsonLd(node);

        expect(node["@type"]).toBe("Person");
        expect(node["sameAs"]).toEqual(urls);
        expect(json).not.toContain("telephone");
        expect(json).not.toContain("+234");
    });

    it("builds 1-indexed BreadcrumbList items with absolute URLs", () => {
        const list = breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Work", path: "/work" },
        ]);

        expect(list["@type"]).toBe("BreadcrumbList");
        expect(list["itemListElement"]).toEqual([
            expect.objectContaining({ position: 1, name: "Home" }),
            expect.objectContaining({ position: 2, name: "Work" }),
        ]);
    });
});
