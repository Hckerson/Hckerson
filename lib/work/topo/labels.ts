import type { TopoLabel, TopoLabelSlots } from "@/lib/types/topo";
import {
    TOPO_CELL,
    TOPO_LABEL_MARGIN,
    TOPO_LABEL_SPACING,
    TOPO_MAX_LABEL_ANGLE,
} from "@/lib/work/topo/constants";

const offerLabel = (slots: TopoLabelSlots, label: Omit<TopoLabel, "score">) => {
    const { x, y } = label;
    if (
        y < slots.height * TOPO_LABEL_MARGIN ||
        y > slots.height * (1 - TOPO_LABEL_MARGIN) ||
        x < 24 ||
        x > slots.width - 24 ||
        slots.avoid.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1)
    ) {
        return;
    }
    const row = Math.floor(y / TOPO_LABEL_SPACING);
    const shifted = x + slots.drift + (row % 2) * (TOPO_LABEL_SPACING / 2);
    const col = Math.floor(shifted / TOPO_LABEL_SPACING);
    const cx = (col + 0.5) * TOPO_LABEL_SPACING;
    const cy = (row + 0.5) * TOPO_LABEL_SPACING;
    const score = (shifted - cx) ** 2 + (y - cy) ** 2;
    if (score > (TOPO_LABEL_SPACING * 0.32) ** 2) {
        return;
    }
    const key = row * 100_000 + col;
    const current = slots.best.get(key);
    if (!current || score < current.score) {
        slots.best.set(key, { ...label, score });
    }
};

export const offerCellLabel = (
    slots: TopoLabelSlots,
    [a, b, c, d]: [number, number, number, number],
    x0: number,
    y0: number,
    level: number,
    t: number,
): void => {
    const gx = b - a + c - d;
    const gy = d - a + c - b;
    const px = gx / (2 * TOPO_CELL);
    const py = gy / (2 * TOPO_CELL);
    const g2 = px * px + py * py;
    const lift = g2 > 0 ? (t - (a + b + c + d) / 4) / g2 : 0;
    const half = TOPO_CELL / 2;
    const ox = Math.max(-half, Math.min(half, lift * px));
    const oy = Math.max(-half, Math.min(half, lift * py));
    let angle = Math.atan2(gx, -gy);
    if (angle > Math.PI / 2) {
        angle -= Math.PI;
    } else if (angle < -Math.PI / 2) {
        angle += Math.PI;
    }
    if (Math.abs(angle) > TOPO_MAX_LABEL_ANGLE) {
        return;
    }
    offerLabel(slots, { x: x0 + half + ox, y: y0 + half + oy, angle, level });
};
