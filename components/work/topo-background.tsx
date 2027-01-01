"use client";

import { useEffect, useRef } from "react";
import type { TopoBackgroundProps } from "@/lib/types/topo";
import { cn } from "@/lib/utils/cn";
import { TOPO_DEFAULTS, TOPO_MASK } from "@/lib/work/topo/constants";
import { startTopo } from "@/lib/work/topo/engine";

export function TopoBackground({
    className,
    children,
    interval = TOPO_DEFAULTS.interval,
    speed = TOPO_DEFAULTS.speed,
    interactive = TOPO_DEFAULTS.interactive,
    seed = TOPO_DEFAULTS.seed,
    labels = TOPO_DEFAULTS.labels,
}: TopoBackgroundProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!(root && canvas && ctx)) {
            return;
        }
        return startTopo(root, canvas, ctx, {
            interval,
            speed,
            interactive,
            seed,
            labels,
        });
    }, [interval, speed, interactive, seed, labels]);

    return (
        <div
            className={cn(
                "relative flex min-h-[560px] w-full items-center justify-center overflow-hidden bg-white text-[oklch(0.21_0.006_285.885)] dark:bg-[oklch(0.141_0.005_285.823)] dark:text-[oklch(0.967_0.001_286.375)]",
                className,
            )}
            ref={rootRef}
        >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <canvas
                    className="h-full w-full opacity-0 transition-opacity duration-500 ease-out"
                    ref={canvasRef}
                    style={{ maskImage: TOPO_MASK }}
                />
            </div>
            {children}
        </div>
    );
}
