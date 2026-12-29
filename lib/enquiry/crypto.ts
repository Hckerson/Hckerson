const encoder = new TextEncoder();

const toBase64Url = (bytes: ArrayBuffer): string =>
    Buffer.from(bytes).toString("base64url");

export const hmac = async (secret: string, value: string): Promise<string> => {
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
    );
    return toBase64Url(
        await crypto.subtle.sign("HMAC", key, encoder.encode(value)),
    );
};

export const safeEqual = (left: string, right: string): boolean => {
    if (left.length !== right.length) return false;
    let difference = 0;
    for (let index = 0; index < left.length; index += 1) {
        difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
    }
    return difference === 0;
};
