import { WRITE_ONLY_IMPORT_PREFIX } from "./constants";

export const scopedId = (teamId: string | undefined, ...parts: string[]): string =>
    [...(teamId ? [teamId] : []), ...parts].join("/");

export const writeOnlyImportId = (teamId: string | undefined, projectId: string, envId: string): string =>
    `${WRITE_ONLY_IMPORT_PREFIX}${scopedId(teamId, projectId, envId)}`;
