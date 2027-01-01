import type { TopoOptions } from "@/lib/types/topo";
import {
    TOPO_COLOR_CHECK_MS,
    TOPO_IDLE_FRAME_MS,
    TOPO_RIPPLE_MS,
} from "@/lib/work/topo/constants";
import { stepHill, watchPixelRatio } from "@/lib/work/topo/motion";
import { createNoise } from "@/lib/work/topo/noise";
import { paintTopo } from "@/lib/work/topo/paint";
import { watchPointer } from "@/lib/work/topo/pointer";
import { createSurface, measureContent, resizeSurface } from "@/lib/work/topo/surface";

export const startTopo = (
    root: HTMLElement,
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    options: TopoOptions,
): (() => void) => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const noise = createNoise(options.seed);
    const surface = createSurface(canvas, ctx);
    const { hill, ripples } = surface;
    let last = 0;
    let lastPaint = 0;
    let raf = 0;
    let visible = true;
    const paint = (now: number) => paintTopo(surface, noise, options, now);
    const frame = (now: number) => {
        raf = 0;
        if (!visible) {
            return;
        }
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
        last = now;
        const hillMoving = stepHill(hill, dt);
        while (ripples.length > 0 && now - (ripples[0]?.start ?? now) > TOPO_RIPPLE_MS) {
            ripples.shift();
        }
        const settling = hillMoving || ripples.length > 0;
        surface.time += dt * options.speed;
        if (settling || now - lastPaint >= TOPO_IDLE_FRAME_MS) {
            paint(now);
            lastPaint = now;
        }
        if (options.speed > 0 || settling) {
            raf = requestAnimationFrame(frame);
        }
    };
    const start = () => {
        if (!raf && visible && !reduceMotion) {
            last = 0;
            raf = requestAnimationFrame(frame);
        }
    };
    let colorTimer = 0;
    const checkColor = () => {
        const next = getComputedStyle(canvas).color;
        if (next !== surface.color) {
            surface.color = next;
            if (reduceMotion || !raf) {
                paint(performance.now());
            }
        }
    };
    const watchColor = () => {
        if (visible && !colorTimer) {
            checkColor();
            colorTimer = window.setInterval(checkColor, TOPO_COLOR_CHECK_MS);
        } else if (!visible && colorTimer) {
            window.clearInterval(colorTimer);
            colorTimer = 0;
        }
    };
    const refit = () => {
        resizeSurface(surface, root);
        paint(performance.now());
    };
    refit();
    canvas.style.opacity = "1";
    start();
    const resizeObserver = new ResizeObserver(refit);
    resizeObserver.observe(canvas);
    const unwatchRatio = watchPixelRatio(refit);
    const contentObserver = new ResizeObserver(() => measureContent(surface, root));
    for (const child of Array.from(root.children)) {
        if (!child.contains(canvas)) {
            contentObserver.observe(child);
        }
    }
    let onScreen = true;
    const updateVisible = () => {
        visible = onScreen && document.visibilityState === "visible";
        watchColor();
        if (visible) {
            start();
        }
    };
    const intersection = new IntersectionObserver(([entry]) => {
        onScreen = entry?.isIntersecting ?? onScreen;
        updateVisible();
    });
    intersection.observe(root);
    document.addEventListener("visibilitychange", updateVisible);
    watchColor();
    const unwatchPointer =
        options.interactive && !reduceMotion ? watchPointer(surface, root, start) : () => {};
    return () => {
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        contentObserver.disconnect();
        unwatchRatio();
        intersection.disconnect();
        document.removeEventListener("visibilitychange", updateVisible);
        window.clearInterval(colorTimer);
        unwatchPointer();
    };
};
