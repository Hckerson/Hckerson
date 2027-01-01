import type { TopoSurface } from "@/lib/types/topo";
import { TOPO_MAX_RIPPLES } from "@/lib/work/topo/constants";

export const watchPointer = (
    surface: TopoSurface,
    root: HTMLElement,
    start: () => void,
): (() => void) => {
    const { canvas, hill, ripples } = surface;
    const local = (event: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") {
            return;
        }
        const point = local(event);
        if (!hill.on) {
            hill.x = point.x;
            hill.y = point.y;
        }
        hill.targetX = point.x;
        hill.targetY = point.y;
        hill.on = true;
        start();
    };
    const onLeave = () => {
        hill.on = false;
        start();
    };
    const onDown = (event: PointerEvent) => {
        if (
            event.target instanceof Element &&
            event.target.closest("a, button, input, textarea")
        ) {
            return;
        }
        const point = local(event);
        ripples.push({ ...point, start: performance.now() });
        if (ripples.length > TOPO_MAX_RIPPLES) {
            ripples.shift();
        }
        start();
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    return () => {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
        root.removeEventListener("pointerdown", onDown);
    };
};
