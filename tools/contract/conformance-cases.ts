export const CONFORMANCE_CASES = "conformance/validation-cases.json";

const MISSING = "missing";

export const conformanceDifferences = (
    copies: Record<string, string | undefined>,
): string[] => {
    const entries = Object.entries(copies);
    const reference = entries.find(([, content]) => content !== undefined);

    return entries.flatMap(([backend, content]) => {
        if (content === undefined) return [`${backend}: ${MISSING}`];
        if (!reference || content === reference[1]) return [];
        return [`${backend}: differs from ${reference[0]}`];
    });
};
