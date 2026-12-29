import "server-only";
import { POSTMARK_API_URL, POSTMARK_STREAM } from "@/lib/site/constants";
import type { EnquiryEmail, SendResult } from "@/lib/types/enquiry";
import { postmarkResponseSchema } from "@/lib/validations/postmark-response";

type SendEmailInput = EnquiryEmail & {
    serverToken: string;
    from: string;
    to: string;
    tag: string;
};

const readJson = async (response: Response): Promise<unknown> => {
    try {
        return await response.json();
    } catch {
        return undefined;
    }
};

export const sendEmail = async (
    input: SendEmailInput,
    fetcher: typeof fetch = fetch,
): Promise<SendResult> => {
    let response: Response;
    try {
        response = await fetcher(POSTMARK_API_URL, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                "X-Postmark-Server-Token": input.serverToken,
            },
            body: JSON.stringify({
                From: input.from,
                To: input.to,
                ReplyTo: input.replyTo,
                Subject: input.subject,
                TextBody: input.textBody,
                Tag: input.tag,
                MessageStream: POSTMARK_STREAM,
            }),
        });
    } catch (error) {
        return {
            ok: false,
            status: 0,
            reason: error instanceof Error ? error.message : "network error",
        };
    }

    const parsed = postmarkResponseSchema.safeParse(await readJson(response));
    if (response.ok && parsed.success && parsed.data.ErrorCode === 0) {
        return { ok: true, messageId: parsed.data.MessageID ?? "" };
    }

    return {
        ok: false,
        status: response.status,
        reason: parsed.success ? parsed.data.Message : "unreadable response",
    };
};
