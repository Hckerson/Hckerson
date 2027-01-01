import "server-only";
import { planBeaconWrite } from "@/lib/metrics/beacon-plan";
import { METRIC_LIMITS } from "@/lib/site/constants";
import type { BeaconPayload, BeaconRecorder } from "@/lib/types/metrics";
import { isBotUserAgent } from "@/lib/utils/user-agent";
import { beaconSchema } from "@/lib/validations/metrics";

export type BeaconDeps = {
    record: BeaconRecorder | undefined;
    siteUrl: string;
    now: Date;
};

const NO_CONTENT = 204;

const isSameOrigin = (request: Request, siteUrl: string): boolean => {
    const origin = request.headers.get("origin");
    if (origin) return origin === new URL(siteUrl).origin;
    return request.headers.get("sec-fetch-site") === "same-origin";
};

const readPayload = async (request: Request): Promise<BeaconPayload | undefined> => {
    const body = await request.text().catch(() => "");
    if (body.length === 0 || body.length > METRIC_LIMITS.beaconBodyMax) return undefined;
    try {
        const parsed = beaconSchema.safeParse(JSON.parse(body));
        return parsed.success ? parsed.data : undefined;
    } catch {
        return undefined;
    }
};

export const handleBeacon = async (request: Request, { record, siteUrl, now }: BeaconDeps): Promise<Response> => {
    if (record && isSameOrigin(request, siteUrl) && !isBotUserAgent(request.headers.get("user-agent"))) {
        const payload = await readPayload(request);
        if (payload) await record(planBeaconWrite(payload), now);
    }
    return new Response(null, { status: NO_CONTENT });
};
