import { describe, expect, it } from "vitest";
import { createSlugger, slugify } from "@/lib/utils/slug";

describe("slugify", () => {
    it("turns headings into lowercase kebab-case", () => {
        expect(slugify("What Broke & How It Was Fixed")).toBe(
            "what-broke-how-it-was-fixed",
        );
    });

    it("strips diacritics and trims edge punctuation", () => {
        expect(slugify("  Café: Résumé! ")).toBe("cafe-resume");
    });

    it("falls back to section for empty or punctuation-only headings", () => {
        expect(slugify("???")).toBe("section");
    });
});

describe("createSlugger", () => {
    it("generates deterministic unique ids for duplicate headings on a page", () => {
        const next = createSlugger();

        expect(next("Decisions")).toBe("decisions");
        expect(next("Decisions")).toBe("decisions-2");
        expect(next("Decisions")).toBe("decisions-3");
    });
});
