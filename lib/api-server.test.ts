import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { API_BASE_URL } from "@/lib/constants";
import { backendFetch } from "./api-server";

const headersOfLastCall = () => {
    const [, init] = vi.mocked(fetch).mock.calls[0];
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

        expect(vi.mocked(fetch).mock.calls[0][0]).toBe(
            `${API_BASE_URL}/api/users/me`,
        );
    });

    it("never serves a stale response", async () => {
        await backendFetch("/api/users/me");

        const [, init] = vi.mocked(fetch).mock.calls[0];
        expect(init?.cache).toBe("no-store");
    });
});
