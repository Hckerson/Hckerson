import Image from "next/image";
import { HOME_COPY } from "@/lib/home/constants";

export function TopBar({ location }: { location: string }) {
    return (
        <div className="z-sticky bg-background flex flex-wrap items-center justify-between gap-4 pt-[1.125rem] pb-3 md:sticky md:top-0 md:py-[1.625rem] md:[html:has(&)]:scroll-pt-[6.25rem]">
            <div className="flex items-center gap-3">
                <Image
                    src={HOME_COPY.headshot}
                    alt=""
                    width={44}
                    height={44}
                    priority
                    className="size-10 shrink-0 rounded-full object-cover sm:size-11"
                />
                <div>
                    <h1 className="text-text text-[1.375rem] font-medium sm:text-[1.5rem]">
                        {HOME_COPY.name}
                    </h1>
                    <p className="text-text-muted mt-0.5 text-[0.8125rem] sm:mt-1 sm:text-[0.9375rem]">
                        {HOME_COPY.role}
                    </p>
                </div>
            </div>
            <p className="forced-boundary bg-card text-text-muted flex w-[26.25rem] max-w-full items-center gap-3 rounded-full px-[1.375rem] py-2.5 text-[0.8125rem] sm:py-3 sm:text-[0.9375rem]">
                <span
                    aria-hidden
                    className="bg-success size-2 shrink-0 rounded-full"
                />
                <span className="truncate">
                    {HOME_COPY.openNow} · {location}
                </span>
            </p>
        </div>
    );
}
