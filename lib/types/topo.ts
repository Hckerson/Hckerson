import type { ReactNode } from "react";

export type TopoRect = { x0: number; y0: number; x1: number; y1: number };

export type TopoLabel = {
    x: number;
    y: number;
    angle: number;
    level: number;
    score: number;
};

export type TopoLabelSlots = {
    drift: number;
    width: number;
    height: number;
    best: Map<number, TopoLabel>;
    avoid: TopoRect[];
};

export type TopoRipple = { x: number; y: number; start: number };

export type TopoHill = {
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    amount: number;
    on: boolean;
};

export type TopoCross = {
    top: number;
    right: number;
    bottom: number;
    left: number;
};

export type TopoPaths = {
    minor: Path2D;
    major: Path2D;
    slots: TopoLabelSlots | null;
};

export type TopoOptions = {
    interval: number;
    speed: number;
    interactive: boolean;
    seed: number;
    labels: boolean;
};

export type TopoNoise = (x: number, y: number, z: number) => number;

export type TopoSurface = {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    width: number;
    height: number;
    cols: number;
    rows: number;
    field: Float32Array;
    color: string;
    time: number;
    hill: TopoHill;
    ripples: TopoRipple[];
    slots: TopoLabelSlots;
};

export type TopoBackgroundProps = Partial<TopoOptions> & {
    className?: string;
    children?: ReactNode;
};
