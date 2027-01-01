import type { ReactNode } from "react";
import { SiteRail } from "@/components/site/site-rail";
import { SkipLink } from "@/components/site/skip-link";
import { VisitBeacon } from "@/components/site/visit-beacon";

export default function SiteLayout({ children }: { children: ReactNode }) {
    return (
        <div className="bg-background flex min-h-dvh flex-col md:flex-row">
            <SkipLink />
            <VisitBeacon />
            <SiteRail />
            <div className="min-w-0 flex-1">{children}</div>
        </div>
    );
}
