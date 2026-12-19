# COETL V1.0 — Docker deployment

This is a fresh-install reference stack for the public V1.0 workflows. It is not an in-place migration of an existing deployment. It starts n8n, its external task runner, and Browserless. The workflow definitions and empty table templates are separate repository files. Baserow is an external dependency; this Compose file does not install Baserow.

## 1. Prerequisites

- Docker Engine or Docker Desktop with Docker Compose v2.
- Network access to the image registries, job sources, API providers and Baserow.
- Your own provider accounts, API access and credentials.
- Sufficient memory and storage for n8n, saved executions and browser sessions. Start with one Browserless session and modest runner concurrency; resource requirements vary with workload.

The n8n and runner version is 3.4.4, matching the source installation. The Browserless image is a configurable open-source Chromium reference; its production registry tag was not available. The default `latest` is mutable. Test the `/function` API, then pin a working version or registry digest before relying on repeatable deployments. No clean-stack runtime test has been performed for this public package.

## 2. Create local configuration

From the repository root on Linux/macOS (or a shell with equivalent tools):

```bash
cp .env.example .env
chmod 600 .env
openssl rand -hex 32
openssl rand -hex 32
openssl rand -hex 32
```

Enter the three separate values into `.env` as `N8N_ENCRYPTION_KEY`, `N8N_RUNNERS_AUTH_TOKEN` and `BROWSERLESS_TOKEN`. Never print or publish the populated file. On Windows, copy the file using PowerShell and generate three independent random 32-byte hex values using a cryptographically secure random generator. Restrict access to the file using OS permissions.

Set `APP_TIMEZONE` to your intended schedule timezone. The reference uses UTC; workflows may also contain explicit timezone expressions (review them separately). Keep the encryption key unchanged once credentials have been created. Back up it and the n8n data together, securely. Do not add real provider API keys to the public template.

## 3. Start and verify

```bash
docker compose config --quiet
docker compose pull
docker compose up -d
docker compose ps
```

Open http://localhost:5678 (or your chosen host port) and create the initial n8n owner account. Allow time for initial database setup.

```bash
curl --fail --silent --show-error http://localhost:5678/healthz
docker compose logs --tail 50 n8n runners browserless
```

The health endpoint checks the n8n service, not the complete job pipeline. Create a temporary manual-trigger workflow with a JavaScript Code node:

```javascript
return [{ json: { status: 'runner_ok' } }];
```

Execute it and verify one result. This tests external task execution. Remove the temporary workflow after testing.

## 4. Recreate connections

Create credentials in n8n's credential manager. Select them explicitly after importing workflow JSON.

| Integration | Credential / configuration |
| --- | --- |
| SerpAPI | Query Auth, parameter `api_key`; assign to SA HTTP in the core workflow. |
| Browserless | Query Auth, parameter `token`; value equals the private `BROWSERLESS_TOKEN` in .env. Assign to Listings HTTP and Detail Request. |
| ModelScope | OpenAI-compatible API credential with the provider's endpoint; assign to OpenAI Chat Model1, Model2 and Model3 (Qwen). |
| Zhipu GLM | Separate OpenAI-compatible credential with the provider's applicable endpoint; assign to OpenAI Chat Model (GLM fallback). Review model availability and API quotas for both providers. |
| Baserow | Baserow Token credential for your own instance; select your Job Opportunities table on the delivery nodes. |

The Workday integration uses the internal URL `http://browserless:3000/function` with POST requests and JSON function payloads. Keep the service name `browserless` or update both nodes together. Do not add the token directly to exported URLs.

Before using Workday, create a temporary HTTP Request node with that URL, Query Auth, POST, JSON body and JSON response. Use a harmless test body:

```json
{
  "code": "export default async ({ page }) => { await page.goto('https://example.com', { waitUntil: 'domcontentloaded' }); return { data: { title: await page.title() }, type: 'application/json' }; }",
  "context": {}
}
```

Verify that the response contains the example page title. If the chosen image uses a browser-prefixed Function API path, verify it against the image documentation and adjust both Workday requests consistently. A failed response can also indicate image/API incompatibility; choose a compatible version before proceeding. The workflow's actual function payloads and timeouts must be tested separately.

## 5. Import workflows and create tables

Use the header-only CSV files in `schemas/` and [DATA_DICTIONARY.md](DATA_DICTIONARY.md) to recreate the n8n Data Tables and Baserow table with the intended types. If header-only import is not supported, create the fields manually. Import the public JSON files under `workflows/`. Re-select each Data Table and Baserow table ID in its nodes; IDs from another installation cannot be reused.

Customize the Candidate Profile, matching criteria, provider settings, geographic/compensation rules and schedules. Keep publishing disabled until all dependencies are configured.

Suggested test order:

1. Employer Discovery, then Employer Enrichment; inspect Employer ATS Registry.
2. ATS workers, one at a time; inspect ATS Job Queue and verify duplicate prevention.
3. COETL core with a small scoring batch; inspect Apply, Consider and Rejected Jobs, and verify queue outcome updates.
4. Baserow Delivery last; verify a repeat delivery creates no duplicates.
5. Review schedules and publish only the desired workflows after test results are satisfactory.

The V1.0 baseline includes both its original hardcoded Lever source and the pre-existing registry-driven Lever worker. Avoid redundant source requests when reviewing schedules. The Delete Duplicates maintenance workflow performs real deletions; inspect the proposed records first and use a disposable test table for initial testing.

## 6. Security and maintenance

- Only n8n is published to the host, bound to loopback. The task broker and Browserless have no published ports. Access a remote host via an SSH tunnel or configure an authenticated HTTPS reverse proxy; do not expose this local HTTP configuration publicly. For HTTPS, adjust the public URL, proxy settings, protocol and secure-cookie configuration as described in n8n's documentation.
- SSRF checks are enabled in n8n and the internal Browserless hostname is the only explicit exception. This does not enforce Browserless's own outbound network policy. Restrict browser egress to intended public destinations and block access to private networks and cloud metadata using network-level controls appropriate to your deployment. Treat external job pages as untrusted input.
- Keep access to workflow editing and the Docker host limited to trusted operators. External runners isolate Code node execution; no host Docker socket or production mounts are provided.
- No real credentials, data, or personal profile are bundled. n8n execution logs and stored job data may contain sensitive information after you run workflows.
- Execution history is configured to prune after seven days. Adjust retention for your needs; back up the named data volume and encryption key before updates. The default database is SQLite. Stop the stack before making a filesystem-level backup of its data volume.
- Stop without deleting stored data with `docker compose down`. Do not use `docker compose down -v` unless you intend to destroy the stored n8n data.
- Keep the n8n and runner versions matched. Review security advisories and upgrade together after testing; the historical V1.0 pin is not a promise of current security support.

## Official references

- [n8n task runners](https://docs.n8n.io/hosting/configuration/task-runners/)
- [n8n SSRF protection](https://docs.n8n.io/hosting/securing/ssrf-protection/)
- [n8n security variables](https://docs.n8n.io/hosting/configuration/environment-variables/security/)
- [Browserless open-source deployment](https://docs.browserless.io/enterprise/open-source)
- [Browserless Function API](https://docs.browserless.io/rest-apis/function)
