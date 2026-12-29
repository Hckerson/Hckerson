import { BOT_USER_AGENT_MARKERS } from "@/lib/site/constants";

export const isBotUserAgent = (userAgent: string | null): boolean => {
    if (!userAgent || userAgent.trim() === "") return true;
    const lower = userAgent.toLowerCase();
    return BOT_USER_AGENT_MARKERS.some((marker) => lower.includes(marker));
};
