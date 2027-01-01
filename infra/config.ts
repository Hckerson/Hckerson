import * as pulumi from "@pulumi/pulumi";
import { CONFIG_VALUE_ENV_VARS, MARKER_PREFIX, WRITE_ONLY_ENV_VARS } from "./constants";

export type EnvVarKey = (typeof CONFIG_VALUE_ENV_VARS)[number] | (typeof WRITE_ONLY_ENV_VARS)[number];

export type EnvVarState = { id: string; sensitive: boolean; targets: string[] };

export type StackSettings = {
    projectId: string;
    projectName: string;
    teamId: string | undefined;
    siteUrl: string;
    envVars: Record<EnvVarKey, EnvVarState>;
    marketplace: { resourceId: string; connectionId: string; environments: string[] };
};

const filled = (label: string, value: string): string => {
    if (value.startsWith(MARKER_PREFIX)) {
        throw new Error(`Set ${label} in infra/Pulumi.prod.yaml before running Pulumi (infra/README.md).`);
    }
    return value;
};

const readEnvVars = (config: pulumi.Config): Record<EnvVarKey, EnvVarState> => {
    const raw = config.requireObject<Record<EnvVarKey, EnvVarState>>("envVars");
    for (const key of [...CONFIG_VALUE_ENV_VARS, ...WRITE_ONLY_ENV_VARS]) {
        const entry = raw[key];
        if (!entry) throw new Error(`envVars.${key} is missing from infra/Pulumi.prod.yaml.`);
        filled(`envVars.${key}.id`, entry.id);
    }
    return raw;
};

export const readStackSettings = (): StackSettings => {
    const config = new pulumi.Config();
    const marketplace = config.requireObject<StackSettings["marketplace"]>("marketplace");
    return {
        projectId: filled("projectId", config.require("projectId")),
        projectName: config.require("projectName"),
        teamId: config.get("teamId"),
        siteUrl: filled("siteUrl", config.require("siteUrl")),
        envVars: readEnvVars(config),
        marketplace: {
            resourceId: filled("marketplace.resourceId", marketplace.resourceId),
            connectionId: filled("marketplace.connectionId", marketplace.connectionId),
            environments: marketplace.environments,
        },
    };
};
