import { BEACON_HASH } from "@/lib/metrics/constants";
import { ENQUIRY_STORE_KEYS, VITALS_DIGEST } from "@/lib/site/constants";

const DAY_MS = 86_400_000;
const DAY_KEY_LENGTH = 10;

export const utcDay = (moment: Date): string => moment.toISOString().slice(0, DAY_KEY_LENGTH);

export const beaconDayKey = (day: string): string =>
    `${ENQUIRY_STORE_KEYS.metricPrefix}:${day}:${BEACON_HASH.suffix}`;

export const digestWeeks = (
    now: Date,
    days: number = VITALS_DIGEST.windowDays,
): { current: string[]; previous: string[] } => {
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const week = (offset: number) =>
        Array.from({ length: days }, (_, index) => utcDay(new Date(today - (offset + days - index) * DAY_MS)));
    return { current: week(0), previous: week(days) };
};
