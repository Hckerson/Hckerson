import { VITAL_LIMITS, VITAL_NAMES, VITAL_OVERFLOW_BUCKET, VITAL_THRESHOLDS } from "@/lib/metrics/constants";
import { mergeDays } from "@/lib/metrics/vital-histogram";
import { VITALS_DIGEST } from "@/lib/site/constants";
import type {
    BeaconDay,
    BucketRange,
    VitalComparison,
    VitalHistogram,
    VitalName,
    VitalShares,
    VitalSummary,
    VitalsDigestReport,
    VitalsWeek,
} from "@/lib/types/metrics";

const P75 = 0.75;

type BucketEdge = BucketRange & { key: string };

export const bucketEdges = (name: VitalName): BucketEdge[] => {
    const { max, buckets } = VITAL_LIMITS[name];
    const uppers: number[] = [...buckets, max];
    return uppers.map((upper, index) => ({
        key: index < buckets.length ? String(upper) : VITAL_OVERFLOW_BUCKET,
        lower: uppers[index - 1] ?? 0,
        upper,
    }));
};

export const sampleCount = ({ buckets }: VitalHistogram): number =>
    Object.values(buckets).reduce((sum, count) => sum + count, 0);

export const p75Range = (histogram: VitalHistogram): BucketRange => {
    const edges = bucketEdges(histogram.name);
    const rank = Math.ceil(sampleCount(histogram) * P75);
    let seen = 0;
    for (const { key, lower, upper } of edges) {
        seen += histogram.buckets[key] ?? 0;
        if (seen >= rank) return { lower, upper };
    }
    const last = edges.at(-1);
    return { lower: last?.lower ?? 0, upper: last?.upper ?? 0 };
};

export const vitalShares = (histogram: VitalHistogram): VitalShares => {
    const { good, poor } = VITAL_THRESHOLDS[histogram.name];
    const n = sampleCount(histogram);
    const tally = { good: 0, needsImprovement: 0, poor: 0 };
    for (const { key, lower, upper } of bucketEdges(histogram.name)) {
        const count = histogram.buckets[key] ?? 0;
        if (upper <= good) tally.good += count;
        else if (lower >= poor) tally.poor += count;
        else tally.needsImprovement += count;
    }
    if (n === 0) return tally;
    return { good: tally.good / n, needsImprovement: tally.needsImprovement / n, poor: tally.poor / n };
};

export const summariseVital = (
    histogram: VitalHistogram,
    minSamples: number = VITALS_DIGEST.minSamples,
): VitalSummary => {
    const n = sampleCount(histogram);
    return {
        name: histogram.name,
        route: histogram.route,
        n,
        enough: n >= minSamples,
        p75: p75Range(histogram),
        shares: vitalShares(histogram),
    };
};

export const summariseWeek = (days: readonly BeaconDay[], cap: number, minSamples?: number): VitalsWeek => ({
    days: days.map(({ day }) => day),
    beacons: days.reduce((sum, { beacons }) => sum + beacons, 0),
    cappedDays: days.filter(({ beacons }) => beacons >= cap).map(({ day }) => day),
    summaries: mergeDays(days).map((histogram) => summariseVital(histogram, minSamples)),
});

const rowKey = ({ name, route }: { name: VitalName; route: string }): string => `${route}\u0000${name}`;

const byRouteThenVital = (a: VitalComparison, b: VitalComparison): number =>
    a.route.localeCompare(b.route) || VITAL_NAMES.indexOf(a.name) - VITAL_NAMES.indexOf(b.name);

export const compareWeeks = (current: readonly VitalSummary[], previous: readonly VitalSummary[]): VitalComparison[] => {
    const rows = new Map<string, VitalComparison>();
    for (const summary of [...current, ...previous]) {
        rows.set(rowKey(summary), { name: summary.name, route: summary.route, current: undefined, previous: undefined });
    }
    for (const summary of current) {
        const row = rows.get(rowKey(summary));
        if (row) row.current = summary;
    }
    for (const summary of previous) {
        const row = rows.get(rowKey(summary));
        if (row) row.previous = summary;
    }
    return [...rows.values()].sort(byRouteThenVital);
};

export const buildVitalsReport = (
    currentDays: readonly BeaconDay[],
    previousDays: readonly BeaconDay[],
    cap: number,
    minSamples?: number,
): VitalsDigestReport => {
    const current = summariseWeek(currentDays, cap, minSamples);
    const previous = summariseWeek(previousDays, cap, minSamples);
    return { current, previous, rows: compareWeeks(current.summaries, previous.summaries) };
};

export const isEmptyReport = ({ current, previous }: VitalsDigestReport): boolean =>
    current.beacons === 0 && previous.beacons === 0;
