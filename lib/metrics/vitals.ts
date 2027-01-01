import { BEACON_HASH, VITAL_LIMITS, VITAL_NAMES, VITAL_OVERFLOW_BUCKET } from "@/lib/metrics/constants";
import type { VitalName, VitalValues } from "@/lib/types/metrics";

export const bucketVital = (name: VitalName, value: number): string => {
    const { max, buckets } = VITAL_LIMITS[name];
    const clamped = Math.min(Math.max(value, 0), max);
    const bound = buckets.find((upper) => clamped <= upper);
    return bound === undefined ? VITAL_OVERFLOW_BUCKET : String(bound);
};

export const vitalField = (name: VitalName, route: string, bucket: string): string =>
    [name, route, bucket].join(BEACON_HASH.fieldSeparator);

export const vitalFields = (route: string, vitals: VitalValues): string[] =>
    VITAL_NAMES.flatMap((name) => {
        const value = vitals[name];
        return value === undefined ? [] : [vitalField(name, route, bucketVital(name, value))];
    });
