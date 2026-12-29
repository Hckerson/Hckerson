import "server-only";
import { logServerEvent } from "@/lib/log/server-log";

export const failOpen = async <T>(
    scope: string,
    operation: string,
    fallback: T,
    run: () => Promise<T>,
): Promise<T> => {
    try {
        return await run();
    } catch (error) {
        logServerEvent(`${scope}.error`, {
            operation,
            message: error instanceof Error ? error.message : String(error),
        });
        return fallback;
    }
};
