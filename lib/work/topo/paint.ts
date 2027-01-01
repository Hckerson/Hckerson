import type { TopoNoise, TopoOptions, TopoSurface } from "@/lib/types/topo";
import {
    TOPO_LABEL_BASE,
    TOPO_LABEL_FONT,
    TOPO_LABEL_STEP,
    TOPO_MIN_INTERVAL,
} from "@/lib/work/topo/constants";
import { traceContours } from "@/lib/work/topo/contours";
import { sampleField } from "@/lib/work/topo/field";

const drawLabels = (surface: TopoSurface) => {
    const { ctx } = surface;
    ctx.font = TOPO_LABEL_FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const label of surface.slots.best.values()) {
        const text = `${TOPO_LABEL_BASE + label.level * TOPO_LABEL_STEP}`;
        const w = ctx.measureText(text).width + 8;
        ctx.save();
        ctx.translate(Math.round(label.x), Math.round(label.y));
        ctx.rotate(label.angle);
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.fillRect(-w / 2, -6, w, 12);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.5;
        ctx.fillText(text, 0, 0.5);
        ctx.restore();
    }
};

export const paintTopo = (
    surface: TopoSurface,
    noise: TopoNoise,
    options: TopoOptions,
    now: number,
): void => {
    sampleField(surface, noise, now);
    const { ctx, slots } = surface;
    const minor = new Path2D();
    const major = new Path2D();
    slots.best.clear();
    slots.drift = surface.time * 6;
    slots.width = surface.width;
    slots.height = surface.height;
    traceContours(
        surface.field,
        surface.cols,
        surface.rows,
        Math.max(options.interval, TOPO_MIN_INTERVAL),
        { minor, major, slots: options.labels ? slots : null },
    );
    ctx.clearRect(0, 0, surface.width, surface.height);
    ctx.strokeStyle = surface.color;
    ctx.fillStyle = surface.color;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 0.75;
    ctx.stroke(minor);
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = 1.1;
    ctx.stroke(major);
    if (options.labels) {
        drawLabels(surface);
    }
    ctx.globalAlpha = 1;
};
