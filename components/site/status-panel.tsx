import type { ReactNode } from "react";
import { Panel } from "@/components/common/panel";
import { STATUS_TITLE_ID } from "@/lib/site/status-constants";

export const STATUS_PILL =
    "min-h-touch-min border-border-dark text-text duration-fast hover:bg-wash-hover inline-flex items-center rounded-full border px-5 text-[0.875rem] font-medium transition-colors sm:text-[0.9375rem]";

export const STATUS_PILL_SOLID =
    "min-h-touch-min border-primary bg-primary text-primary-foreground duration-fast hover:bg-primary-dark inline-flex items-center rounded-full border px-5 text-[0.875rem] font-medium transition-colors sm:text-[0.9375rem]";

export function StatusPanel({
    title,
    code,
    lead,
    children,
}: {
    title: string;
    code: string;
    lead: ReactNode;
    children: ReactNode;
}) {
    return (
        <main
            id="main"
            className="flex px-4 py-10 md:min-h-dvh md:items-center md:justify-center lg:px-[1.875rem]"
        >
            <Panel className="w-full max-w-[40rem]">
                <h1
                    id={STATUS_TITLE_ID}
                    tabIndex={-1}
                    className="text-text-muted text-[1.25rem] font-normal outline-none sm:text-[1.625rem]"
                >
                    {title}
                </h1>
                <p className="text-text mt-3.5 mb-2.5 text-[6rem] leading-[1.1] font-medium tracking-[-0.03em]">
                    {code}
                </p>
                <p className="text-text-secondary text-[0.9375rem] leading-[1.6] sm:text-[1.0625rem]">
                    {lead}
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">{children}</div>
            </Panel>
        </main>
    );
}
