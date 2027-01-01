"use client";

import { CopyEmailButton } from "@/components/common/copy-email-button";
import { STATUS_PILL_SOLID, StatusPanel } from "@/components/site/status-panel";
import { SITE_LABELS } from "@/lib/site/constants";
import { CONTACT_EMAIL, STATUS_COPY } from "@/lib/site/status-constants";

export function ServerErrorPanel({ retry }: { retry: () => void }) {
    const copy = STATUS_COPY.serverError;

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
            <button type="button" onClick={retry} className={STATUS_PILL_SOLID}>
                {SITE_LABELS.tryAgain}
            </button>
            <CopyEmailButton email={CONTACT_EMAIL} />
        </StatusPanel>
    );
}
