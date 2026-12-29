import { describe, expect, it } from "vitest";
import { RESUME_PDF_ROUTE } from "@/lib/constants";
import { config } from "@/proxy";

describe("proxy config", () => {
    it("runs only on the resume PDF route", () => {
        expect(config.matcher).toBe(RESUME_PDF_ROUTE);
    });
});
