"use client";

import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { useCallback, useEffect, useState } from "react";
import { createPageBatch, isVitalName } from "@/lib/metrics/page-batch";
import { pathOfNavigation, sendBeaconPayload } from "@/lib/metrics/send-beacon";
import type { BeaconMetric, ReportedVital } from "@/lib/types/metrics";

export function VisitBeacon({ kind = "visit" }: { kind?: BeaconMetric }) {
    const pathname = usePathname();
    const [batch] = useState(() => createPageBatch(kind));

    useEffect(() => {
        batch.addView(pathname);
    }, [batch, pathname]);

    const report = useCallback(
        ({ name, value, navigationURL }: ReportedVital) => {
            if (isVitalName(name)) batch.addVital(pathOfNavigation(navigationURL, window.location.pathname), name, value);
        },
        [batch],
    );
    useReportWebVitals(report);

    useEffect(() => {
        const flush = () => batch.drain().forEach(sendBeaconPayload);
        const onVisibility = () => {
            if (document.visibilityState === "hidden") flush();
        };
        document.addEventListener("visibilitychange", onVisibility);
        window.addEventListener("pagehide", flush);
        return () => {
            document.removeEventListener("visibilitychange", onVisibility);
            window.removeEventListener("pagehide", flush);
        };
    }, [batch]);

    return null;
}
