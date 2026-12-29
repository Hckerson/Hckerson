import { SITE_URL } from "@/lib/constants";
import { handleBeacon } from "@/lib/metrics/beacon";
import { createMetricCounter } from "@/lib/metrics/store";

export const POST = (request: Request): Promise<Response> =>
    handleBeacon(request, { count: createMetricCounter(), siteUrl: SITE_URL, now: new Date() });
