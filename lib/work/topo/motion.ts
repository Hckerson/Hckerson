import type { TopoHill } from "@/lib/types/topo";
import { TOPO_HILL_FOLLOW, TOPO_HILL_RISE } from "@/lib/work/topo/constants";

export const stepHill = (hill: TopoHill, dt: number): boolean => {
    const follow = 1 - Math.exp(-TOPO_HILL_FOLLOW * dt);
    hill.x += (hill.targetX - hill.x) * follow;
    hill.y += (hill.targetY - hill.y) * follow;
    const goal = hill.on ? 1 : 0;
    hill.amount += (goal - hill.amount) * (1 - Math.exp(-TOPO_HILL_RISE * dt));
    return (
        Math.abs(hill.targetX - hill.x) > 0.5 ||
        Math.abs(hill.targetY - hill.y) > 0.5 ||
        Math.abs(goal - hill.amount) > 0.002
    );
};

export const watchPixelRatio = (onChange: () => void): (() => void) => {
    let query: MediaQueryList | null = null;
    const changed = () => {
        watch();
        onChange();
    };
    const watch = () => {
        query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
        query.addEventListener("change", changed, { once: true });
    };
    watch();
    return () => query?.removeEventListener("change", changed);
};
