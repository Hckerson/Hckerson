import { describe, expect, it } from "vitest";
import { createFormToken, verifyFormToken } from "@/lib/enquiry/token";

const SECRET = "s".repeat(32);

describe("form token", () => {
    it("verifies a token it issued and returns the issue time", async () => {
        const token = await createFormToken(SECRET, 1000);
        expect(await verifyFormToken(SECRET, token, 5000)).toEqual({ valid: true, issuedAt: 1000 });
    });

    it("rejects a token signed with another secret", async () => {
        const token = await createFormToken("o".repeat(32), 1000);
        expect(await verifyFormToken(SECRET, token, 5000)).toEqual({ valid: false });
    });

    it("rejects tampered, future, malformed and missing tokens", async () => {
        const token = await createFormToken(SECRET, 1000);
        const [, signature] = token.split(".");
        expect(await verifyFormToken(SECRET, `999.${signature}`, 5000)).toEqual({ valid: false });
        expect(await verifyFormToken(SECRET, await createFormToken(SECRET, 9000), 5000)).toEqual({ valid: false });
        expect(await verifyFormToken(SECRET, `${token}.x`, 5000)).toEqual({ valid: false });
        expect(await verifyFormToken(SECRET, null, 5000)).toEqual({ valid: false });
    });
});
