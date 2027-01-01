import { z } from "zod";
import { BEACON_PAYLOAD_LIMITS, VITAL_NAMES } from "@/lib/metrics/constants";
import { BEACON_METRICS } from "@/lib/site/constants";

const vitalValue = z.number().finite().nonnegative();

export const beaconSchema = z.strictObject({
    kind: z.enum(BEACON_METRICS),
    path: z.string().max(BEACON_PAYLOAD_LIMITS.pathMax).optional(),
    views: z
        .number()
        .int()
        .positive()
        .transform((views) => Math.min(views, BEACON_PAYLOAD_LIMITS.viewsMax))
        .default(1),
    vitals: z.partialRecord(z.enum(VITAL_NAMES), vitalValue).optional(),
});
