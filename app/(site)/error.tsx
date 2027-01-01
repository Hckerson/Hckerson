"use client";

import { ServerErrorPanel } from "@/components/site/server-error-panel";
import { STATUS_COPY } from "@/lib/site/status-constants";

export default function Error({ retry }: { retry: () => void }) {
    return (
        <>
            <title>{STATUS_COPY.serverError.title}</title>
            <meta name="robots" content="noindex" />
            <ServerErrorPanel retry={retry} />
        </>
    );
}
