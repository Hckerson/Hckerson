import type { Metadata } from "next";
import { NotFoundPanel } from "@/components/site/not-found-panel";
import { SiteShell } from "@/components/site/site-shell";
import { STATUS_COPY } from "@/lib/site/status-constants";

export const metadata: Metadata = {
    title: STATUS_COPY.notFound.documentTitle,
};

export default function NotFound() {
    return (
        <SiteShell>
            <NotFoundPanel />
        </SiteShell>
    );
}
