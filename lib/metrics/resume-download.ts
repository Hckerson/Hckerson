import { isBotUserAgent } from "@/lib/utils/user-agent";

const FULL_RANGE = /^bytes=0-$/;

export const isCountedDownload = (request: Request): boolean => {
    if (request.method !== "GET") return false;
    if (isBotUserAgent(request.headers.get("user-agent"))) return false;
    const range = request.headers.get("range");
    return range === null || FULL_RANGE.test(range.trim());
};
