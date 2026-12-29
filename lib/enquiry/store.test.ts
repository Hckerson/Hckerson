import { describe, expect, it } from "vitest";
import { parseHeld } from "@/lib/enquiry/store";

const item = {
    reference: "a",
    receivedAt: "2026-12-24T10:00:00.000Z",
    reasons: ["honeypot"],
    enquiry: { name: "Ada", email: "ada@example.com", kind: "other", message: "Hello there, a role for you." },
};

describe("parseHeld", () => {
    it("reads items stored as JSON strings or already decoded", () => {
        expect(parseHeld([JSON.stringify(item), item])).toHaveLength(2);
    });

    it("skips unreadable items without dropping the readable ones", () => {
        const parsed = parseHeld(["{not json", { reference: "x" }, JSON.stringify(item)]);
        expect(parsed).toHaveLength(1);
        expect(parsed[0]?.reference).toBe("a");
    });
});
