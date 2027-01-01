"use client";

import { useSyncExternalStore } from "react";
import { STATUS_COPY } from "@/lib/site/status-constants";

const subscribe = () => () => {};

export function RequestedPath() {
    const path = useSyncExternalStore(
        subscribe,
        () => window.location.pathname,
        () => null,
    );

    if (!path) return null;

    return (
        <span className="mt-1 block">
            {STATUS_COPY.notFound.requested}{" "}
            <code className="text-text font-mono text-[0.875em] break-all">
                {path}
            </code>
            .
        </span>
    );
}
