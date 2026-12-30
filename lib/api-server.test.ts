import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { API_BASE_URL } from "@/lib/constants";
import { backendFetch } from "./api-server";

const firstCall = () => {
    const call = vi.mocked(fetch).mock.calls[0];
    if (!call) throw new Error("fetch was not called");
    return call;
};

const headersOfLastCall = () => {
    const [, init] = firstCall();
    return new Headers(init?.headers);
};

beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}")));
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("calling the backend from the server", () => {
    it("sends JSON and keeps the caller's headers", async () => {
        await backendFetch("/api/health", { headers: { "X-Trace": "1" } });

        expect(headersOfLastCall().get("content-type")).toBe(
            "application/json",
        );
        expect(headersOfLastCall().get("x-trace")).toBe("1");
    });

    it("resolves the path against the backend, not the app origin", async () => {
        await backendFetch("/api/users/me");

        expect(firstCall()[0]).toBe(
            `${API_BASE_URL}/api/users/me`,
        );
    });

    it("never serves a stale response", async () => {
        await backendFetch("/api/users/me");

        const [, init] = firstCall();
        expect(init?.cache).toBe("no-store");
    });
});
