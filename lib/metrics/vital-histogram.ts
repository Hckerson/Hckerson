import { BEACON_HASH, VITAL_LIMITS, VITAL_NAMES, VITAL_OVERFLOW_BUCKET } from "@/lib/metrics/constants";
import type { BeaconDay, VitalHistogram, VitalName } from "@/lib/types/metrics";

const toCount = (raw: unknown): number => {
    const count = Number(raw);
    return Number.isFinite(count) && count > 0 ? count : 0;
};

const isVitalName = (value: string): value is VitalName => (VITAL_NAMES as readonly string[]).includes(value);

const isKnownBucket = (name: VitalName, bucket: string): boolean =>
    bucket === VITAL_OVERFLOW_BUCKET || VITAL_LIMITS[name].buckets.some((upper) => String(upper) === bucket);

const histogramKey = ({ name, route }: VitalHistogram): string => [name, route].join(BEACON_HASH.fieldSeparator);

export const mergeHistograms = (histograms: readonly VitalHistogram[]): VitalHistogram[] => {
    const merged = new Map<string, VitalHistogram>();
    for (const histogram of histograms) {
        const key = histogramKey(histogram);
        const target = merged.get(key) ?? { name: histogram.name, route: histogram.route, buckets: {} };
        for (const [bucket, count] of Object.entries(histogram.buckets)) {
            target.buckets[bucket] = (target.buckets[bucket] ?? 0) + count;
        }
        merged.set(key, target);
    }
    return [...merged.values()];
};

const parseField = (field: string, raw: unknown): VitalHistogram[] => {
    const [name, route, bucket, ...rest] = field.split(BEACON_HASH.fieldSeparator);
    if (rest.length > 0 || name === undefined || !route || bucket === undefined) return [];
    if (!isVitalName(name) || !isKnownBucket(name, bucket)) return [];
    const count = toCount(raw);
    return count === 0 ? [] : [{ name, route, buckets: { [bucket]: count } }];
};

export const parseBeaconDay = (day: string, hash: Record<string, unknown> | null | undefined): BeaconDay => {
    const fields = Object.entries(hash ?? {});
    return {
        day,
        beacons: toCount(hash?.[BEACON_HASH.budgetField]),
        histograms: mergeHistograms(fields.flatMap(([field, raw]) => parseField(field, raw))),
    };
};

export const mergeDays = (days: readonly BeaconDay[]): VitalHistogram[] =>
    mergeHistograms(days.flatMap((day) => day.histograms));
