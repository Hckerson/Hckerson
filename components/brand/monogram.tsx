import { cn } from "@/lib/utils/cn";

export function Monogram({ className }: { className?: string }) {
    return (
        <span
            aria-hidden
            className={cn(
                "inline-block bg-current [mask-image:url(/brand/hk-monogram.svg)] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]",
                className,
            )}
        />
    );
}
