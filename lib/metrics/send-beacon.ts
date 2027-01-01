import { BEACON_ROUTE } from "@/lib/constants";
import type { PageBatchPayload } from "@/lib/types/metrics";

export const sendBeaconPayload = (payload: PageBatchPayload): void => {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon(BEACON_ROUTE, body)) return;
    void fetch(BEACON_ROUTE, { method: "POST", body, keepalive: true }).catch(() => undefined);
};

export const pathOfNavigation = (navigationURL: string | undefined, fallback: string): string => {
    if (!navigationURL) return fallback;
    try {
        return new URL(navigationURL).pathname;
    } catch {
        return fallback;
    }
};
