import { BEACON_PAYLOAD_LIMITS, VITAL_NAMES } from "@/lib/metrics/constants";
import type { BeaconMetric, PageBatchPayload, VitalName, VitalValues } from "@/lib/types/metrics";

type PendingView = { views: number; vitals: VitalValues };

const VITAL_SET: ReadonlySet<string> = new Set(VITAL_NAMES);

export const isVitalName = (name: string): name is VitalName => VITAL_SET.has(name);

const roundVital = (name: VitalName, value: number): number => {
    if (name !== "CLS") return Math.round(value);
    const scale = 10 ** BEACON_PAYLOAD_LIMITS.clsDecimals;
    return Math.round(value * scale) / scale;
};

export const createPageBatch = (kind: BeaconMetric) => {
    const pending = new Map<string, PendingView>();

    const entry = (path: string): PendingView => {
        const existing = pending.get(path);
        if (existing) return existing;
        const created: PendingView = { views: 0, vitals: {} };
        pending.set(path, created);
        return created;
    };

    return {
        addView: (path: string): void => {
            const view = entry(path);
            view.views = Math.min(view.views + 1, BEACON_PAYLOAD_LIMITS.viewsMax);
        },
        addVital: (path: string, name: VitalName, value: number): void => {
            if (!Number.isFinite(value) || value < 0) return;
            entry(path).vitals[name] = roundVital(name, value);
        },
        drain: (): PageBatchPayload[] => {
            const payloads = [...pending].flatMap(([path, { views, vitals }]): PageBatchPayload[] => {
                if (views === 0) return [];
                const hasVitals = Object.keys(vitals).length > 0;
                return [{ kind, path, views, ...(hasVitals ? { vitals } : {}) }];
            });
            pending.clear();
            return payloads;
        },
    };
};
