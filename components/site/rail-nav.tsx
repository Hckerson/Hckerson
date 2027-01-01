"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HOME_ROUTE } from "@/lib/constants";
import { Icon } from "@/components/ui/icon";
import { RAIL_ICONS } from "@/lib/home/constants";
import { SITE_LABELS, SITE_NAV } from "@/lib/site/constants";
import { cn } from "@/lib/utils/cn";

const isCurrent = (pathname: string, href: string) =>
    href === HOME_ROUTE ? pathname === href : pathname.startsWith(href);

export function RailNav() {
    const pathname = usePathname();

    return (
        <nav
            aria-label={SITE_LABELS.siteNavName}
            className="mt-1.5 basis-full md:mt-0 md:basis-auto"
        >
            <ul className="flex items-center justify-between md:flex-col md:gap-[1.625rem]">
                {SITE_NAV.map((item) => {
                    const current = isCurrent(pathname, item.href);
                    return (
                        <li key={item.href}>
                            <Link
                                href={item.href}
                                aria-label={item.label}
                                aria-current={current ? "page" : undefined}
                                className={cn(
                                    "h-touch-min duration-fast md:w-touch-min flex w-12 items-center justify-center rounded-full transition-colors",
                                    current
                                        ? "bg-secondary text-text forced-colors:outline-2 forced-colors:outline-offset-2 forced-colors:outline-[Highlight] forced-colors:outline-solid"
                                        : "text-text-muted hover:bg-wash-hover hover:text-text",
                                )}
                            >
                                <Icon
                                    name={RAIL_ICONS[item.href]}
                                    className="size-5 md:size-6"
                                />
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
