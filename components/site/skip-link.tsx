import { SITE_LABELS } from "@/lib/site/constants";

export function SkipLink() {
    return (
        <a
            href="#main"
            className="sr-only z-skip-link rounded-full bg-primary px-5 py-3 text-ui-base font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
            {SITE_LABELS.skipToContent}
        </a>
    );
}
