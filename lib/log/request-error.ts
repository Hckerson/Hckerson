export type RequestErrorFields = {
    digest: string | undefined;
    name: string;
    path: string;
    method: string;
    routePath: string;
    routeType: string;
};

export const describeRequestError = (
    error: unknown,
    request: { path: string; method: string },
    context: { routePath: string; routeType: string },
): RequestErrorFields => ({
    digest:
        typeof error === "object" && error !== null && "digest" in error
            ? String(error.digest)
            : undefined,
    name: error instanceof Error ? error.name : typeof error,
    path: request.path,
    method: request.method,
    routePath: context.routePath,
    routeType: context.routeType,
});
