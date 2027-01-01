import Link from "next/link";
import { Monogram } from "@/components/brand/monogram";
import { RailNav } from "@/components/site/rail-nav";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { HOME_ROUTE, SITE_NAME } from "@/lib/constants";

export function SiteRail() {
    return (
        <header className="z-sticky border-border bg-background md:bg-sidebar sticky top-0 flex w-full flex-wrap items-center justify-between border-b px-4 pt-3 pb-2.5 md:h-dvh md:w-[5.25rem] md:shrink-0 md:flex-col md:flex-nowrap md:justify-start md:gap-[1.625rem] md:border-b-0 md:px-0 md:pt-[1.875rem] md:pb-7 forced-colors:border-[CanvasText] md:forced-colors:border-r max-md:[html:has(&)]:scroll-pt-[7.3125rem]">
            <Link
                href={HOME_ROUTE}
                className="size-touch-min text-text flex items-center justify-center rounded-full"
            >
                <Monogram className="size-[1.875rem] md:size-[2.125rem]" />
                <span className="sr-only">{SITE_NAME}</span>
            </Link>
            <div className="md:order-last md:mt-auto">
                <ThemeToggle />
            </div>
            <RailNav />
        </header>
    );
}
