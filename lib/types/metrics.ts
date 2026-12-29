import type { BEACON_METRICS, SERVER_METRICS } from "@/lib/site/constants";

export type BeaconMetric = (typeof BEACON_METRICS)[number];

export type ServerMetric = (typeof SERVER_METRICS)[number];

export type MetricKind = BeaconMetric | ServerMetric;
