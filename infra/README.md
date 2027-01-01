# Infrastructure (Pulumi)

This Pulumi program declares Hckerson's Vercel setup: the project, the env vars the project owns, the tracing sampling rules and the Marketplace connection to the Upstash database (owner decision row 34). Every resource is **imported, never created**, and each is `protect`ed and `retainOnDelete`, so Pulumi can't delete the live project.

**What is declared where**
- Schedules stay in `vercel.json`.
- The Upstash credentials are managed by the Marketplace connection and stay out of this program.
- Upstash itself and Postmark's DKIM and DNS records wait for a custom domain.

**Secrets**
- Secret env vars are declared write-only (`valueWo`, imported with the `write-only:` prefix). Their values never reach Pulumi state or git, and Pulumi never sends them.
- Change a secret's value in the Vercel dashboard, as today.
- Never set `valueWoVersion`: it would push the placeholder over the real value.

## Secrets the drift job needs

| Name | What it is | Where it goes |
| --- | --- | --- |
| `PULUMI_ACCESS_TOKEN` | Pulumi Cloud personal access token | GitHub Actions secret; your shell for local runs |
| `VERCEL_API_TOKEN` | Vercel token scoped to the account that owns the project | GitHub Actions secret; your shell for local runs |

`.github/workflows/infra-drift.yml` runs `pulumi preview --refresh --expect-no-changes` daily at 06:17 UTC and on manual dispatch. It fails when the live setup differs from this program.

## First-time setup (owner)

### 1. Pulumi Cloud account and token

1. Sign up at [app.pulumi.com](https://app.pulumi.com) on the Free plan (one user).
2. In Pulumi Cloud, open Personal access tokens, create a token named `hckerson-infra`, and copy it.
3. Install the CLI and log in:
   ```sh
   brew install pulumi/tap/pulumi
   export PULUMI_ACCESS_TOKEN=<token>
   pulumi login
   cd infra && pulumi stack init prod
   ```
   The stack must be named `prod` to match `Pulumi.prod.yaml`.

### 2. Vercel token

1. In Vercel → Account Settings → Tokens, create a token. Set its scope to the account or team that owns the Hckerson project, and give it an expiry.
2. Run `export VERCEL_API_TOKEN=<token>`.

### 3. Project id, team id and env var ids

1. **Project id:** Project → Settings → General → Project ID (`prj_…`). Put it in `hckerson-infra:projectId`.
2. **Team id on Hobby (unverified whether it's needed):**
   ```sh
   curl -s -H "Authorization: Bearer $VERCEL_API_TOKEN" https://api.vercel.com/v2/user | jq '.user.defaultTeamId'
   curl -s -o /dev/null -w '%{http_code}\n' -H "Authorization: Bearer $VERCEL_API_TOKEN" https://api.vercel.com/v9/projects/<prj_id>
   ```
   If the second call returns 200, leave `teamId` unset. If it returns 404 and works with `?teamId=<defaultTeamId>` appended, add `hckerson-infra:teamId: <team id>` to `Pulumi.prod.yaml`.
3. **Env var ids:**
   ```sh
   curl -s -H "Authorization: Bearer $VERCEL_API_TOKEN" "https://api.vercel.com/v10/projects/<prj_id>/env" | jq '.envs[] | {key, id, type, target}'
   ```
   Append `?teamId=…` if step 2 needed it. For each key listed in `Pulumi.prod.yaml`:
   - set `id`;
   - set `sensitive: true` when `type` is `sensitive` (otherwise `false`);
   - copy `target` into `targets`.

   The Upstash keys are left out on purpose. If a listed key doesn't exist in Vercel, tell the coordinator before going on, because import would fail.
4. **siteUrl:** the exact current value of `NEXT_PUBLIC_SITE_URL` in Vercel (non-sensitive, so the env call above shows it with `?decrypt=true`).
5. **Marketplace ids (unverified paths):**
   - `resourceId` is the Upstash store id (`store_…`). It shows in the Storage tab, on the database's page URL.
   - `connectionId` is `<team or account id>/<store id>/<connection id>`. The connection id appears in the browser network tab on the database's Projects page.

   Leave `environments` matching the connection's current environments.

### 4. Import

The program carries an `import` option on every resource, so a preview *is* the import plan:

```sh
cd infra
pulumi preview
```

Expect 10 `= import` lines (the project, 7 env vars, tracing, the Upstash connection) and no create, update or delete. Then adopt them with `pulumi up`.

If the preview says inputs don't match for the project, print the exact inputs Vercel holds with the command below. Then send the coordinator the fields that differ, so the program is updated:

```sh
pulumi import vercel:index/project:Project project <prj_id or team_id/prj_id> --preview-only --out /tmp/project.ts
```

For the tracing resource, the dashboard order must be `/api/beacon` 0%, then `/api` 100%, then the catch-all 10%, all environments. Otherwise import reports a mismatch.

Adopting a single resource on its own (only if asked):

```sh
pulumi import vercel:index/projectEnvironmentVariable:ProjectEnvironmentVariable NEXT_PUBLIC_SITE_URL <prj_id>/<env_id>
pulumi import vercel:index/projectEnvironmentVariable:ProjectEnvironmentVariable POSTMARK_SERVER_TOKEN 'write-only:<prj_id>/<env_id>'
pulumi import vercel:index/projectTracing:ProjectTracing tracing <prj_id>
pulumi import vercel:index/marketplaceResourceConnection:MarketplaceResourceConnection upstash <team>/<store_id>/<conn_id>
```

Each id takes a `team_id/` prefix when step 2 needed one.

### 5. GitHub secrets

```sh
gh secret set PULUMI_ACCESS_TOKEN
gh secret set VERCEL_API_TOKEN
```

Or use Settings → Secrets and variables → Actions → New repository secret. Then run Actions → Infra drift → Run workflow.

### 6. First refresh preview

```sh
cd infra && pulumi preview --refresh --expect-no-changes
```

It should report no changes.

- **What it compares:** the project, the tracing rules, the connection, and each env var's key, targets and sensitivity. Deletions are caught.
- **What it can't see:** secret values. They are write-only and never read back, so a secret changed in the dashboard is not drift.
- **Unverified:** whether the Pulumi bridge shows `valueWo` as a standing diff on refresh. If the preview reports a change on `valueWo` alone, send it to the coordinator; the fix is `ignoreChanges: ["valueWo"]` on those env vars.
