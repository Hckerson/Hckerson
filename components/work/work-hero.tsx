import { TopoBackground } from "@/components/work/topo-background";
import { WORK_COPY } from "@/lib/work/constants";

export function WorkHero() {
    return (
        <section className="forced-boundary bg-card relative flex min-h-[15rem] items-end overflow-hidden rounded-[1.375rem] p-5 sm:min-h-[23.75rem] lg:p-7">
            <TopoBackground
                labels={false}
                className="absolute inset-0 min-h-0 bg-transparent dark:bg-transparent"
            >
                {null}
            </TopoBackground>
            <h1 className="text-text relative max-w-[40rem] text-[1.5rem] leading-[1.3] font-normal tracking-[-0.01em] sm:text-[1.875rem]">
                {WORK_COPY.headline}
            </h1>
        </section>
    );
}
