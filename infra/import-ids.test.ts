import { describe, expect, it } from "vitest";
import { scopedId, writeOnlyImportId } from "./import-ids";

describe("scopedId", () => {
    it("joins the parts without a team on a personal account", () => {
        expect(scopedId(undefined, "prj_1", "env_1")).toBe("prj_1/env_1");
    });

    it("prefixes the team when one is set", () => {
        expect(scopedId("team_1", "prj_1")).toBe("team_1/prj_1");
    });
});

describe("writeOnlyImportId", () => {
    it("marks the import write-only so the value never enters state", () => {
        expect(writeOnlyImportId(undefined, "prj_1", "env_1")).toBe("write-only:prj_1/env_1");
        expect(writeOnlyImportId("team_1", "prj_1", "env_1")).toBe("write-only:team_1/prj_1/env_1");
    });
});
