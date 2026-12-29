import { hmac, safeEqual } from "@/lib/enquiry/crypto";
import type { VerifiedToken } from "@/lib/types/enquiry";

const SEPARATOR = ".";

export const createFormToken = async (
    secret: string,
    issuedAt: number,
): Promise<string> => {
    const payload = String(issuedAt);
    return `${payload}${SEPARATOR}${await hmac(secret, payload)}`;
};

export const verifyFormToken = async (
    secret: string,
    token: unknown,
    now: number,
): Promise<VerifiedToken> => {
    if (typeof token !== "string") return { valid: false };

    const [payload, signature, extra] = token.split(SEPARATOR);
    if (!payload || !signature || extra !== undefined) return { valid: false };

    const issuedAt = Number(payload);
    if (!Number.isSafeInteger(issuedAt) || issuedAt > now) {
        return { valid: false };
    }

    return safeEqual(signature, await hmac(secret, payload))
        ? { valid: true, issuedAt }
        : { valid: false };
};
