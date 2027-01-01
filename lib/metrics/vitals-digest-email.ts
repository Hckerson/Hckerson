import { VITAL_UNITS, VITALS_DIGEST_COPY as COPY } from "@/lib/metrics/constants";
import { METRIC_LIMITS, VITALS_DIGEST } from "@/lib/site/constants";
import type { EnquiryEmail } from "@/lib/types/enquiry";
import type { VitalComparison, VitalSummary, VitalsDigestReport, VitalsWeek } from "@/lib/types/metrics";

const PERCENT = 100;

const percent = (share: number): string => `${Math.round(share * PERCENT)}%`;

const span = ({ days }: VitalsWeek): string => `${days[0] ?? ""} to ${days.at(-1) ?? ""}`;

const describe = (summary: VitalSummary | undefined, minSamples: number): string => {
    if (!summary) return COPY.noSamples;
    if (!summary.enough) return `n ${summary.n}, ${COPY.tooFew} (under ${minSamples})`;
    const unit = VITAL_UNITS[summary.name];
    const { good, needsImprovement, poor } = summary.shares;
    return [
        `n ${summary.n}`,
        `p75 ${summary.p75.lower}-${summary.p75.upper}${unit}`,
        `${COPY.good} ${percent(good)}`,
        `${COPY.needsImprovement} ${percent(needsImprovement)}`,
        `${COPY.poor} ${percent(poor)}`,
    ].join(", ");
};

const routeBlock = (route: string, rows: readonly VitalComparison[], minSamples: number): string[] => [
    route,
    ...rows.flatMap(({ name, current, previous }) => [
        `  ${name} ${COPY.thisWeek}: ${describe(current, minSamples)}`,
        `  ${name} ${COPY.lastWeek}: ${describe(previous, minSamples)}`,
    ]),
];

const groupByRoute = (rows: readonly VitalComparison[]): Map<string, VitalComparison[]> => {
    const groups = new Map<string, VitalComparison[]>();
    for (const row of rows) groups.set(row.route, [...(groups.get(row.route) ?? []), row]);
    return groups;
};

const cappedLine = ({ current, previous }: VitalsDigestReport, cap: number): string => {
    const days = [...previous.cappedDays, ...current.cappedDays];
    const list = days.length > 0 ? `${days.join(", ")} (${COPY.cappedNote})` : COPY.none;
    return `${COPY.cappedLabel} (${cap}): ${list}`;
};

export const composeVitalsDigestEmail = (
    report: VitalsDigestReport,
    replyTo: string,
    { cap = METRIC_LIMITS.beaconDailyCap, minSamples = VITALS_DIGEST.minSamples }: { cap?: number; minSamples?: number } = {},
): EnquiryEmail => {
    const { current, previous } = report;
    const header = [
        `${COPY.subject}, ${span(current)} (${COPY.utc}), ${COPY.beside} ${span(previous)}.`,
        `${COPY.beaconsLabel}: ${current.beacons} ${COPY.thisWeek}, ${previous.beacons} ${COPY.lastWeek}.`,
        cappedLine(report, cap),
        COPY.chromiumNote,
    ];
    const blocks = [...groupByRoute(report.rows)].map(([route, rows]) => routeBlock(route, rows, minSamples).join("\n"));
    return {
        subject: `${COPY.subject}: ${span(current)}`,
        replyTo,
        textBody: [header.join("\n"), ...blocks].join("\n\n"),
    };
};
