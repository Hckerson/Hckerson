import { toRoutePattern } from "@/lib/metrics/route-pattern";
import { vitalFields } from "@/lib/metrics/vitals";
import type { BeaconIncrement, BeaconPayload } from "@/lib/types/metrics";

export const planBeaconWrite = ({ kind, path, views, vitals }: BeaconPayload): BeaconIncrement[] => {
    const route = path === undefined ? undefined : toRoutePattern(path);
    const vitalIncrements =
        route === undefined || vitals === undefined
            ? []
            : vitalFields(route, vitals).map((field) => ({ field, by: 1 }));
    return [{ field: kind, by: views }, ...vitalIncrements];
};
