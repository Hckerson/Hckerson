import "server-only";

export const logServerEvent = (
    event: string,
    fields: Record<string, unknown> = {},
): void => {
    process.stderr.write(
        `${JSON.stringify({ event, at: new Date().toISOString(), ...fields })}\n`,
    );
};
