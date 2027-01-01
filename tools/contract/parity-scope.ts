export const STARTER_ONLY_GATE =
    "starter-only gate: run pnpm contract:parity in next-setup";

export type ParityScope =
    | { readonly kind: "starter-only"; readonly message: string }
    | {
          readonly kind: "run";
          readonly present: readonly string[];
          readonly missing: readonly string[];
      };

export const parityScope = (
    contracts: Readonly<Record<string, string>>,
    exists: (path: string) => boolean,
): ParityScope => {
    const starters = Object.entries(contracts);
    const present = starters
        .filter(([, path]) => exists(path))
        .map(([starter]) => starter);

    if (present.length === 0)
        return { kind: "starter-only", message: STARTER_ONLY_GATE };

    return {
        kind: "run",
        present,
        missing: starters
            .filter(([starter]) => !present.includes(starter))
            .map(([starter]) => starter),
    };
};
