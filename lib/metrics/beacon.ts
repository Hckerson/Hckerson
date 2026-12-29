import "server-only";
import type { MetricCounter } from "@/lib/metrics/store";
import { METRIC_LIMITS } from "@/lib/site/constants";
import { isBotUserAgent } from "@/lib/utils/user-agent";
import { beaconSchema } from "@/lib/validations/metrics";

export type BeaconDeps = {
    count: MetricCounter | undefined;
    siteUrl: string;
    now: Date;
};

const NO_CONTENT = 204;

const isSameOrigin = (request: Request, siteUrl: string): boolean => {
    const origin = request.headers.get("origin");
    if (origin) return origin === new URL(siteUrl).origin;
    return request.headers.get("sec-fetch-site") === "same-origin";
};

const readKind = async (request: Request) => {
    const body = await request.text().catch(() => "");
    if (body.length === 0 || body.length > METRIC_LIMITS.beaconBodyMax) return undefined;
    try {
        const parsed = beaconSchema.safeParse(JSON.parse(body));
        return parsed.success ? parsed.data.kind : undefined;
    } catch {
        return undefined;
    }
};

export const handleBeacon = async (request: Request, { count, siteUrl, now }: BeaconDeps): Promise<Response> => {
    if (count && isSameOrigin(request, siteUrl) && !isBotUserAgent(request.headers.get("user-agent"))) {
        const kind = await readKind(request);
        if (kind) await count(kind, now, METRIC_LIMITS.beaconDailyCap);
    }
    return new Response(null, { status: NO_CONTENT });
};
