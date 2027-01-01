"use client";

import { useState } from "react";
import { COPY_FEEDBACK_MS, SITE_LABELS } from "@/lib/site/constants";

export function CopyEmailButton({ email }: { email: string }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
        } catch {
            window.location.href = `mailto:${email}`;
        }
    };

    return (
        <button
            type="button"
            onClick={copy}
            className="min-h-touch-min border-border-dark text-text duration-fast hover:bg-wash-hover inline-flex items-center rounded-full border px-5 text-[0.875rem] font-medium transition-colors sm:text-[0.9375rem]"
        >
            <span aria-live="polite">
                {copied ? SITE_LABELS.copied : SITE_LABELS.copyEmail}
            </span>
        </button>
    );
}
