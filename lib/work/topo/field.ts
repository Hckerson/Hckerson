import type { TopoNoise, TopoSurface } from "@/lib/types/topo";
import {
    TOPO_CELL,
    TOPO_HILL_HEIGHT,
    TOPO_HILL_SPREAD,
    TOPO_RIPPLE_HEIGHT,
    TOPO_RIPPLE_MS,
    TOPO_RIPPLE_SPEED,
    TOPO_RIPPLE_WAVELENGTH,
    TOPO_RIPPLE_WIDTH,
    TOPO_TERRAIN_SCALE,
} from "@/lib/work/topo/constants";

const rippleAt = (surface: TopoSurface, x: number, y: number, now: number) => {
    const ringWidth = 2 * TOPO_RIPPLE_WIDTH * TOPO_RIPPLE_WIDTH;
    let v = 0;
    for (const ripple of surface.ripples) {
        const age = now - ripple.start;
        const reach = age * TOPO_RIPPLE_SPEED;
        const d = Math.hypot(x - ripple.x, y - ripple.y) - reach;
        const fadeOut = 1 - age / TOPO_RIPPLE_MS;
        v +=
            TOPO_RIPPLE_HEIGHT *
            fadeOut *
            fadeOut *
            Math.exp(-(d * d) / ringWidth) *
            Math.cos((d / TOPO_RIPPLE_WAVELENGTH) * Math.PI * 2);
    }
    return v;
};

export const sampleField = (
    surface: TopoSurface,
    noise: TopoNoise,
    now: number,
): void => {
    const { hill } = surface;
    const z = surface.time * 0.05;
    const drift = surface.time * 6;
    const hillOn = hill.amount > 0.001;
    const spread = 2 * TOPO_HILL_SPREAD * TOPO_HILL_SPREAD;
    for (let j = 0; j < surface.rows; j++) {
        const y = j * TOPO_CELL;
        for (let i = 0; i < surface.cols; i++) {
            const x = i * TOPO_CELL;
            const nx = (x + drift) / TOPO_TERRAIN_SCALE;
            const ny = y / TOPO_TERRAIN_SCALE;
            let v =
                noise(nx, ny, z) * 0.78 +
                noise(nx * 2.3 + 17.1, ny * 2.3 + 4.7, z * 1.4) * 0.22;
            if (hillOn) {
                const dx = x - hill.x;
                const dy = y - hill.y;
                v +=
                    TOPO_HILL_HEIGHT *
                    hill.amount *
                    Math.exp(-(dx * dx + dy * dy) / spread);
            }
            v += rippleAt(surface, x, y, now);
            surface.field[j * surface.cols + i] = v;
        }
    }
};
