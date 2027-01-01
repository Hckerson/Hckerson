import { SITE_URL } from "@/lib/constants";
import { handleBeacon } from "@/lib/metrics/beacon";
import { createBeaconRecorder } from "@/lib/metrics/store";

export const POST = (request: Request): Promise<Response> =>
    handleBeacon(request, { record: createBeaconRecorder(), siteUrl: SITE_URL, now: new Date() });
