import { describe, expect, it } from "vitest";
import { sendEmail } from "@/lib/email/send-email";
import { POSTMARK_API_URL } from "@/lib/site/constants";

const input = {
    subject: "Hi",
    textBody: "Body",
    replyTo: "ada@example.com",
    serverToken: "token",
    from: "site@example.com",
    to: "owner@example.com",
    tag: "enquiry",
};

const respond = (status: number, body: unknown): typeof fetch =>
    async () => new Response(JSON.stringify(body), { status });

describe("sendEmail", () => {
    it("posts to Postmark with the server token and returns the message id", async () => {
        let seen: { url: string; init: RequestInit | undefined } | undefined;
        const fetcher: typeof fetch = async (url, init) => {
            seen = { url: String(url), init };
            return new Response(JSON.stringify({ ErrorCode: 0, Message: "OK", MessageID: "m-1" }));
        };
        expect(await sendEmail(input, fetcher)).toEqual({ ok: true, messageId: "m-1" });
        expect(seen?.url).toBe(POSTMARK_API_URL);
        expect(new Headers(seen?.init?.headers).get("X-Postmark-Server-Token")).toBe("token");
        expect(JSON.parse(String(seen?.init?.body))).toMatchObject({ ReplyTo: "ada@example.com", TextBody: "Body" });
    });

    it("reports a Postmark error code as a failure", async () => {
        const result = await sendEmail(input, respond(422, { ErrorCode: 300, Message: "Invalid email" }));
        expect(result).toEqual({ ok: false, status: 422, reason: "Invalid email" });
    });

    it("reports network errors with status 0", async () => {
        const fetcher: typeof fetch = async () => {
            throw new Error("offline");
        };
        expect(await sendEmail(input, fetcher)).toEqual({ ok: false, status: 0, reason: "offline" });
    });
});
