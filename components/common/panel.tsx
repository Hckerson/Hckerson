import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function Panel({
    title,
    titleId,
    className,
    aside,
    children,
}: {
    title?: string;
    titleId?: string;
    className?: string;
    aside?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section
            aria-labelledby={titleId}
            className={cn(
                "forced-boundary bg-card rounded-[1.375rem] p-5 lg:p-7",
                className,
            )}
        >
            {title && titleId ? (
                <div className="mb-3 flex items-center justify-between gap-3">
                    <h2
                        id={titleId}
                        className="text-text-muted text-[0.9375rem] font-medium"
                    >
                        {title}
                    </h2>
                    {aside}
                </div>
            ) : null}
            {children}
        </section>
    );
}
