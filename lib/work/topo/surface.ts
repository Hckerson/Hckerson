import type { TopoSurface } from "@/lib/types/topo";
import { TOPO_CELL, TOPO_MAX_DPR } from "@/lib/work/topo/constants";

export const createSurface = (
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
): TopoSurface => ({
    canvas,
    ctx,
    width: 0,
    height: 0,
    cols: 0,
    rows: 0,
    field: new Float32Array(0),
    color: "",
    time: 0,
    hill: { x: 0, y: 0, targetX: 0, targetY: 0, amount: 0, on: false },
    ripples: [],
    slots: { drift: 0, width: 0, height: 0, best: new Map(), avoid: [] },
});

export const measureContent = (surface: TopoSurface, root: HTMLElement): void => {
    const { canvas, slots } = surface;
    const origin = canvas.getBoundingClientRect();
    slots.avoid = [];
    for (const child of Array.from(root.children)) {
        if (child.contains(canvas)) {
            continue;
        }
        const r = child.getBoundingClientRect();
        slots.avoid.push({
            x0: r.left - origin.left - 16,
            y0: r.top - origin.top - 12,
            x1: r.right - origin.left + 16,
            y1: r.bottom - origin.top + 12,
        });
    }
};

export const resizeSurface = (surface: TopoSurface, root: HTMLElement): void => {
    const { canvas, ctx } = surface;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, TOPO_MAX_DPR);
    surface.width = rect.width;
    surface.height = rect.height;
    canvas.width = Math.round(surface.width * dpr);
    canvas.height = Math.round(surface.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    surface.cols = Math.ceil(surface.width / TOPO_CELL) + 1;
    surface.rows = Math.ceil(surface.height / TOPO_CELL) + 1;
    surface.field = new Float32Array(surface.cols * surface.rows);
    surface.color = getComputedStyle(canvas).color;
    measureContent(surface, root);
};
