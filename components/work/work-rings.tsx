import {
    RING_CENTRE,
    RING_CORE_RADIUS,
    RING_RADII,
    SHARE_CARD_PANEL,
    ringOpacity,
} from "@/lib/brand/share-card";
import { WORK_RINGS_SCALE } from "@/lib/work/constants";

export function WorkRings() {
    return (
        <svg
            aria-hidden="true"
            width={SHARE_CARD_PANEL.width * WORK_RINGS_SCALE}
            height={SHARE_CARD_PANEL.height * WORK_RINGS_SCALE}
            viewBox={`0 0 ${SHARE_CARD_PANEL.width} ${SHARE_CARD_PANEL.height}`}
            overflow="visible"
            className="pointer-events-none absolute -top-[45px] right-[12px] max-w-none"
        >
            <g
                fill="none"
                stroke="currentColor"
                className="text-border dark:text-[#323236]"
            >
                {RING_RADII.map((radius, index) => (
                    <circle
                        key={radius}
                        cx={RING_CENTRE.x}
                        cy={RING_CENTRE.y}
                        r={radius}
                        strokeOpacity={ringOpacity(index)}
                        vectorEffect="non-scaling-stroke"
                    />
                ))}
            </g>
            <circle
                cx={RING_CENTRE.x}
                cy={RING_CENTRE.y}
                r={RING_CORE_RADIUS}
                className="fill-background-muted dark:fill-[#262629]"
            />
        </svg>
    );
}
