import { routeKey } from "./generate-contract.ts";
import type { OpenApiDocument } from "./openapi-document.ts";

const ERROR_STATUS = /^[13-5](\d\d|XX)$/i;
const ABSENT = "absent";

export type ErrorCodes = Map<string, string[]>;

export const documentedErrorCodes = (document: OpenApiDocument): ErrorCodes =>
    new Map(
        Object.values(document.paths).flatMap((operations) =>
            Object.values(operations).flatMap(({ operationId, responses }) =>
                operationId
                    ? [
                          [
                              routeKey(operationId),
                              Object.keys(responses ?? {})
                                  .filter((status) => ERROR_STATUS.test(status))
                                  .map((status) => status.toUpperCase())
                                  .sort(),
                          ] as const,
                      ]
                    : [],
            ),
        ),
    );

const listed = (codes: string[] | undefined): string =>
    codes === undefined ? ABSENT : `[${codes.join(", ")}]`;

export const errorCodeDifferences = (
    backends: Record<string, ErrorCodes>,
): string[] => {
    const entries = Object.entries(backends);
    const operations = [
        ...new Set(entries.flatMap(([, codes]) => [...codes.keys()])),
    ].sort();

    return operations.flatMap((operation) => {
        const described = entries.map(
            ([backend, codes]) =>
                [backend, listed(codes.get(operation))] as const,
        );
        const distinct = new Set(described.map(([, codes]) => codes));

        return distinct.size <= 1
            ? []
            : [
                  `${operation}: ${described.map(([backend, codes]) => `${backend} ${codes}`).join(" · ")}`,
              ];
    });
};
