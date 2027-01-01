import { describe, expect, it } from "vitest";
import { SECURITY_HEADERS } from "@/lib/site/security-headers";

const value = (key: string) => SECURITY_HEADERS.find((header) => header.key === key)?.value;

describe("SECURITY_HEADERS", () => {
    it("forces HTTPS for two years with subdomains", () => {
        expect(value("Strict-Transport-Security")).toMatch(/max-age=63072000; includeSubDomains/);
    });

    it("blocks framing and MIME sniffing", () => {
        expect(value("X-Frame-Options")).toBe("DENY");
        expect(value("X-Content-Type-Options")).toBe("nosniff");
    });

    it("has no duplicate keys", () => {
        const keys = SECURITY_HEADERS.map((header) => header.key);
        expect(new Set(keys).size).toBe(keys.length);
    });
});
