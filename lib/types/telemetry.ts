export type SpanAttributeValue = string | number | boolean;

export type SpanAttributes = Record<string, SpanAttributeValue>;

export type SpanRecorder = {
    set: (attributes: SpanAttributes) => void;
};
