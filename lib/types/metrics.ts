import type { z } from "zod";
import type { VITAL_NAMES } from "@/lib/metrics/constants";
import type { BEACON_METRICS, SERVER_METRICS } from "@/lib/site/constants";
import type { beaconSchema } from "@/lib/validations/metrics";

export type BeaconMetric = (typeof BEACON_METRICS)[number];

export type ServerMetric = (typeof SERVER_METRICS)[number];

export type MetricKind = BeaconMetric | ServerMetric;

export type VitalName = (typeof VITAL_NAMES)[number];

export type VitalValues = Partial<Record<VitalName, number>>;

export type PageBatchPayload = { kind: BeaconMetric; path: string; views: number; vitals?: VitalValues };

export type ReportedVital = { name: string; value: number; navigationURL?: string };

export type BeaconPayload = z.output<typeof beaconSchema>;

export type BeaconIncrement = { field: string; by: number };

export type BeaconOutcome = "recorded" | "over-budget" | "failed";

export type BeaconRecorder = (increments: BeaconIncrement[], now: Date) => Promise<BeaconOutcome>;

export type BeaconPipeline = {
    hincrby: (key: string, field: string, by: number) => unknown;
    pexpire: (key: string, milliseconds: number) => unknown;
    exec: () => Promise<unknown>;
};

export type BeaconRedis = {
    hget: (key: string, field: string) => Promise<unknown>;
    pipeline: () => BeaconPipeline;
};

export type CounterRedis = {
    get: (key: string) => Promise<unknown>;
    incr: (key: string) => Promise<number>;
    pexpire: (key: string, milliseconds: number) => Promise<unknown>;
};

export type VitalHistogram = { name: VitalName; route: string; buckets: Record<string, number> };

export type BeaconDay = { day: string; beacons: number; histograms: VitalHistogram[] };

export type BucketRange = { lower: number; upper: number };

export type VitalShares = { good: number; needsImprovement: number; poor: number };

export type VitalSummary = {
    name: VitalName;
    route: string;
    n: number;
    enough: boolean;
    p75: BucketRange;
    shares: VitalShares;
};

export type VitalComparison = {
    name: VitalName;
    route: string;
    current: VitalSummary | undefined;
    previous: VitalSummary | undefined;
};

export type VitalsWeek = { days: string[]; beacons: number; cappedDays: string[]; summaries: VitalSummary[] };

export type VitalsDigestReport = { current: VitalsWeek; previous: VitalsWeek; rows: VitalComparison[] };
