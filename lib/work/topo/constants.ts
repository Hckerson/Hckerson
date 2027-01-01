export const TOPO_CELL = 12;
export const TOPO_MIN_INTERVAL = 0.01;
export const TOPO_TERRAIN_SCALE = 360;
export const TOPO_INDEX_EVERY = 5;
export const TOPO_HILL_HEIGHT = 0.5;
export const TOPO_HILL_SPREAD = 120;
export const TOPO_HILL_FOLLOW = 9;
export const TOPO_HILL_RISE = 5;
export const TOPO_RIPPLE_MS = 1800;
export const TOPO_RIPPLE_SPEED = 0.24;
export const TOPO_RIPPLE_WIDTH = 42;
export const TOPO_RIPPLE_HEIGHT = 0.2;
export const TOPO_RIPPLE_WAVELENGTH = 96;
export const TOPO_IDLE_FRAME_MS = 33;
export const TOPO_LABEL_SPACING = 210;
export const TOPO_LABEL_BASE = 500;
export const TOPO_LABEL_STEP = 20;
export const TOPO_LABEL_MARGIN = 0.16;
export const TOPO_MAX_LABEL_ANGLE = Math.PI / 3;
export const TOPO_LABEL_FONT =
    "500 10px ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif";
export const TOPO_MAX_RIPPLES = 4;
export const TOPO_COLOR_CHECK_MS = 500;
export const TOPO_MAX_DPR = 2;

export const TOPO_DEFAULTS = {
    interval: 0.07,
    speed: 1,
    interactive: true,
    seed: 26,
    labels: true,
} as const;

export const TOPO_MASK =
    "linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)";
