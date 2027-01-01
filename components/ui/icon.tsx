import { HUGEICONS, ICON_STROKE_WIDTH, ICON_VIEWBOX } from "@/lib/brand/icons";
import type { IconName } from "@/lib/types/brand";

export function Icon({ name, className }: { name: IconName; className?: string }) {
    const icon = HUGEICONS[name];
    const join = icon.roundCap ? "round" : undefined;

    return (
        <svg
            viewBox={ICON_VIEWBOX}
            fill="none"
            stroke="currentColor"
            strokeWidth={ICON_STROKE_WIDTH}
            strokeLinecap={join}
            strokeLinejoin={join}
            aria-hidden
            focusable="false"
            className={className}
        >
            {icon.paths.map((d) => (
                <path key={d} d={d} />
            ))}
        </svg>
    );
}
