"use client";

import { useEffect, useTransition } from "react";
import { CopyEmailButton } from "@/components/common/copy-email-button";
import { STATUS_PILL_SOLID, StatusPanel } from "@/components/site/status-panel";
import { SITE_LABELS } from "@/lib/site/constants";
import {
    CONTACT_EMAIL,
    STATUS_COPY,
    STATUS_TITLE_ID,
} from "@/lib/site/status-constants";

export function ServerErrorPanel({ retry }: { retry: () => void }) {
    const copy = STATUS_COPY.serverError;
    const [retrying, startRetry] = useTransition();

    useEffect(() => {
        document.getElementById(STATUS_TITLE_ID)?.focus();
    }, []);

    return (
        <StatusPanel
            title={copy.title}
            code={copy.code}
            lead={
                <>
                    {copy.lead}{" "}
                    <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="text-text underline-offset-4 hover:underline"
                    >
                        {CONTACT_EMAIL}
                    </a>
                    .
                </>
            }
        >
            <button
                type="button"
                onClick={() => startRetry(retry)}
                disabled={retrying}
                aria-busy={retrying}
                className={`${STATUS_PILL_SOLID} disabled:cursor-progress disabled:opacity-70`}
            >
                <span aria-live="polite">
                    {retrying ? copy.retrying : SITE_LABELS.tryAgain}
                </span>
            </button>
            <CopyEmailButton email={CONTACT_EMAIL} />
        </StatusPanel>
    );
}
