import type { TopoCross, TopoPaths, TopoRect } from "@/lib/types/topo";
import { TOPO_CELL, TOPO_INDEX_EVERY } from "@/lib/work/topo/constants";
import { offerCellLabel } from "@/lib/work/topo/labels";

const cellSegments = (
    path: Path2D,
    index: number,
    box: TopoRect,
    cross: TopoCross,
) => {
    const { x0, y0, x1, y1 } = box;
    const { top, right, bottom, left } = cross;
    const line = (ax: number, ay: number, bx: number, by: number) => {
        path.moveTo(ax, ay);
        path.lineTo(bx, by);
    };
    switch (index) {
        case 1:
        case 14:
            line(x0, left, bottom, y1);
            break;
        case 2:
        case 13:
            line(bottom, y1, x1, right);
            break;
        case 3:
        case 12:
            line(x0, left, x1, right);
            break;
        case 4:
        case 11:
            line(top, y0, x1, right);
            break;
        case 6:
        case 9:
            line(top, y0, bottom, y1);
            break;
        case 7:
        case 8:
            line(x0, left, top, y0);
            break;
        case 5:
            line(x0, left, top, y0);
            line(bottom, y1, x1, right);
            break;
        case 10:
            line(top, y0, x1, right);
            line(x0, left, bottom, y1);
            break;
        default:
            break;
    }
};

const traceCell = (
    field: Float32Array,
    cols: number,
    i: number,
    j: number,
    interval: number,
    paths: TopoPaths,
) => {
    const a = field[j * cols + i] ?? 0;
    const b = field[j * cols + i + 1] ?? 0;
    const c = field[(j + 1) * cols + i + 1] ?? 0;
    const d = field[(j + 1) * cols + i] ?? 0;
    const x0 = i * TOPO_CELL;
    const y0 = j * TOPO_CELL;
    const first = Math.ceil(Math.min(a, b, c, d) / interval);
    const last = Math.floor(Math.max(a, b, c, d) / interval);
    if (first > last) {
        return;
    }
    const box = { x0, y0, x1: x0 + TOPO_CELL, y1: y0 + TOPO_CELL };
    for (let level = first; level <= last; level++) {
        const t = level * interval;
        const index =
            (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
        if (index === 0 || index === 15) {
            continue;
        }
        const isIndex = level % TOPO_INDEX_EVERY === 0;
        cellSegments(isIndex ? paths.major : paths.minor, index, box, {
            top: x0 + TOPO_CELL * ((t - a) / (b - a)),
            right: y0 + TOPO_CELL * ((t - b) / (c - b)),
            bottom: x0 + TOPO_CELL * ((t - d) / (c - d)),
            left: y0 + TOPO_CELL * ((t - a) / (d - a)),
        });
        if (isIndex && paths.slots && index !== 5 && index !== 10) {
            offerCellLabel(paths.slots, [a, b, c, d], x0, y0, level, t);
        }
    }
};

export const traceContours = (
    field: Float32Array,
    cols: number,
    rows: number,
    interval: number,
    paths: TopoPaths,
): void => {
    for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
            traceCell(field, cols, i, j, interval, paths);
        }
    }
};
