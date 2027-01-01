import { SpanStatusCode, type Span, type Tracer } from "@opentelemetry/api";
import { describe, expect, it } from "vitest";
import { TELEMETRY_ATTRIBUTES } from "@/lib/telemetry/constants";
import { withSpan } from "@/lib/telemetry/span";
import type { SpanAttributes } from "@/lib/types/telemetry";

type Recorded = {
    name: string;
    attributes: SpanAttributes;
    status: number | undefined;
    ended: boolean;
};

type FakeOptions = { throwOnStart?: boolean; throwOnEnd?: boolean; throwOnSet?: boolean };

const fakeTracer = (options: FakeOptions = {}) => {
    const spans: Recorded[] = [];
    const tracer = {
        startSpan: (name: string, spanOptions?: { attributes?: SpanAttributes }) => {
            if (options.throwOnStart) throw new Error("tracer down");
            const record: Recorded = { name, attributes: { ...spanOptions?.attributes }, status: undefined, ended: false };
            spans.push(record);
            const span = {
                setAttributes: (attributes: SpanAttributes) => {
                    if (options.throwOnSet) throw new Error("set failed");
                    Object.assign(record.attributes, attributes);
                    return span;
                },
                setAttribute: (key: string, value: string) => {
                    record.attributes[key] = value;
                    return span;
                },
                setStatus: (status: { code: number }) => {
                    record.status = status.code;
                    return span;
                },
                end: () => {
                    if (options.throwOnEnd) throw new Error("end failed");
                    record.ended = true;
                },
                spanContext: () => ({ traceId: "0".repeat(32), spanId: "0".repeat(16), traceFlags: 1 }),
                isRecording: () => true,
            };
            return span as unknown as Span;
        },
    } as unknown as Tracer;
    return { spans, tracer: () => tracer };
};

describe("withSpan", () => {
    it("returns the result, records the attributes and ends the span", async () => {
        const fake = fakeTracer();
        const result = await withSpan("work", { start: 1 }, async (recorder) => {
            recorder.set({ outcome: "sent" });
            return 42;
        }, fake.tracer);

        expect(result).toBe(42);
        expect(fake.spans).toEqual([
            { name: "work", attributes: { start: 1, outcome: "sent" }, status: undefined, ended: true },
        ]);
    });

    it("marks the span as an error with the error type only, ends it and rethrows", async () => {
        const fake = fakeTracer();
        const failing = withSpan("work", {}, async () => {
            throw new TypeError("secret@example.com");
        }, fake.tracer);

        await expect(failing).rejects.toThrow(TypeError);
        const [span] = fake.spans;
        expect(span?.status).toBe(SpanStatusCode.ERROR);
        expect(span?.attributes).toEqual({ [TELEMETRY_ATTRIBUTES.errorType]: "TypeError" });
        expect(JSON.stringify(span)).not.toContain("secret@example.com");
        expect(span?.ended).toBe(true);
    });

    it("still runs the work when the tracer fails to start a span", async () => {
        const fake = fakeTracer({ throwOnStart: true });
        const result = await withSpan("work", {}, async (recorder) => {
            recorder.set({ outcome: "sent" });
            return "done";
        }, fake.tracer);

        expect(result).toBe("done");
        expect(fake.spans).toHaveLength(0);
    });

    it("never fails the work when setting attributes or ending the span throws", async () => {
        const fake = fakeTracer({ throwOnSet: true, throwOnEnd: true });
        const result = await withSpan("work", {}, async (recorder) => {
            recorder.set({ outcome: "sent" });
            return "done";
        }, fake.tracer);

        expect(result).toBe("done");
    });

    it("runs without a registered provider through the default tracer", async () => {
        await expect(withSpan("work", {}, async () => "done")).resolves.toBe("done");
    });
});
