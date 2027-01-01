import * as pulumi from "@pulumi/pulumi";
import * as vercel from "@pulumiverse/vercel";
import { readStackSettings } from "./config";
import {
    CONFIG_VALUE_ENV_VARS,
    PROJECT_FRAMEWORK,
    TRACING_SAMPLING_RULES,
    WRITE_ONLY_ENV_VARS,
    WRITE_ONLY_PLACEHOLDER,
} from "./constants";
import { scopedId, writeOnlyImportId } from "./import-ids";

const settings = readStackSettings();
const team = settings.teamId ? { teamId: settings.teamId } : {};
const adopted = (importId: string): pulumi.CustomResourceOptions => ({
    import: importId,
    protect: true,
    retainOnDelete: true,
});

const project = new vercel.Project(
    "project",
    {
        ...team,
        name: settings.projectName,
        framework: PROJECT_FRAMEWORK,
        manageDeploymentProtection: false,
        managePassport: false,
        manageTrustedSources: false,
    },
    adopted(scopedId(settings.teamId, settings.projectId)),
);

for (const key of CONFIG_VALUE_ENV_VARS) {
    const state = settings.envVars[key];
    new vercel.ProjectEnvironmentVariable(
        key,
        { ...team, projectId: project.id, key, value: settings.siteUrl, sensitive: state.sensitive, targets: state.targets },
        adopted(scopedId(settings.teamId, settings.projectId, state.id)),
    );
}

for (const key of WRITE_ONLY_ENV_VARS) {
    const state = settings.envVars[key];
    new vercel.ProjectEnvironmentVariable(
        key,
        { ...team, projectId: project.id, key, valueWo: WRITE_ONLY_PLACEHOLDER, sensitive: state.sensitive, targets: state.targets },
        adopted(writeOnlyImportId(settings.teamId, settings.projectId, state.id)),
    );
}

new vercel.ProjectTracing(
    "tracing",
    { ...team, projectId: project.id, samplingRules: TRACING_SAMPLING_RULES.map((rule) => ({ ...rule })) },
    adopted(scopedId(settings.teamId, settings.projectId)),
);

new vercel.MarketplaceResourceConnection(
    "upstash",
    {
        ...team,
        projectId: project.id,
        resourceId: settings.marketplace.resourceId,
        environments: settings.marketplace.environments,
    },
    adopted(settings.marketplace.connectionId),
);

export const projectId = project.id;
