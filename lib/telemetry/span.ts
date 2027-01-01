import "server-only";
import { context, SpanStatusCode, trace, type Span, type Tracer } from "@opentelemetry/api";
import { TELEMETRY_ATTRIBUTES, TELEMETRY_TRACER } from "@/lib/telemetry/constants";
import type { SpanAttributes, SpanRecorder } from "@/lib/types/telemetry";

const NOOP_RECORDER: SpanRecorder = { set: () => undefined };

const safely = (step: () => void): void => {
    try {
        step();
    } catch {
        return;
    }
};

const recorderFor = (span: Span): SpanRecorder => ({
    set: (attributes) => safely(() => span.setAttributes(attributes)),
});

const startSpan = (tracer: () => Tracer, name: string, attributes: SpanAttributes): Span | undefined => {
    try {
        return tracer().startSpan(name, { attributes });
    } catch {
        return undefined;
    }
};

const defaultTracer = (): Tracer => trace.getTracer(TELEMETRY_TRACER);

export const withSpan = async <T>(
    name: string,
    attributes: SpanAttributes,
    run: (recorder: SpanRecorder) => Promise<T>,
    tracer: () => Tracer = defaultTracer,
): Promise<T> => {
    const span = startSpan(tracer, name, attributes);
    if (!span) return run(NOOP_RECORDER);

    try {
        return await context.with(trace.setSpan(context.active(), span), () => run(recorderFor(span)));
    } catch (error) {
        safely(() => {
            span.setAttribute(TELEMETRY_ATTRIBUTES.errorType, error instanceof Error ? error.name : typeof error);
            span.setStatus({ code: SpanStatusCode.ERROR });
        });
        throw error;
    } finally {
        safely(() => span.end());
    }
};
