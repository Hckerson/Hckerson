import { caseStudyRoute, postRoute } from "@/lib/constants";

export const VITAL_NAMES = ["LCP", "INP", "CLS"] as const;

export const VITAL_LIMITS = {
    LCP: { max: 60_000, buckets: [500, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 7000, 10_000] },
    INP: { max: 20_000, buckets: [50, 100, 150, 200, 300, 400, 500, 750, 1000] },
    CLS: { max: 10, buckets: [0.025, 0.05, 0.075, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5] },
} as const;

export const VITAL_OVERFLOW_BUCKET = "inf";

export const SLUG_PLACEHOLDER = "[slug]";

export const DYNAMIC_ROUTE_PATTERNS = [caseStudyRoute(SLUG_PLACEHOLDER), postRoute(SLUG_PLACEHOLDER)] as const;

export const BEACON_HASH = {
    suffix: "beacon",
    budgetField: "beacons",
    fieldSeparator: "|",
} as const;

export const BEACON_PAYLOAD_LIMITS = {
    pathMax: 200,
    viewsMax: 20,
    clsDecimals: 4,
} as const;

export const VITAL_THRESHOLDS = {
    LCP: { good: 2500, poor: 4000 },
    INP: { good: 200, poor: 500 },
    CLS: { good: 0.1, poor: 0.25 },
} as const;

export const VITAL_UNITS = { LCP: " ms", INP: " ms", CLS: "" } as const;

export const VITALS_DIGEST_COPY = {
    subject: "Field Core Web Vitals",
    thisWeek: "this week",
    lastWeek: "last week",
    beside: "beside",
    utc: "UTC",
    beaconsLabel: "Beacons",
    chromiumNote:
        "These numbers are Chromium-weighted: Firefox and Safari send no soft navigations, so per-route figures lean on Chromium visitors.",
    cappedLabel: "Days that hit the daily beacon cap",
    cappedNote: "beacons after the cap were dropped, so those days undercount",
    none: "none",
    tooFew: "too few samples",
    noSamples: "no samples",
    good: "good",
    needsImprovement: "needs improvement",
    poor: "poor",
} as const;
