import { registerOTel } from "@vercel/otel";
import { logServerEvent } from "@/lib/log/server-log";
import { TELEMETRY_SERVICE_NAME } from "@/lib/telemetry/constants";

export const register = (): void => {
    try {
        registerOTel({ serviceName: TELEMETRY_SERVICE_NAME });
    } catch (error) {
        logServerEvent("telemetry.register-failed", {
            reason: error instanceof Error ? error.name : typeof error,
        });
    }
};
