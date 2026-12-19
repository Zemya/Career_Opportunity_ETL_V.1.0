# COETL V1.0 — installation and first run

Use this checklist for a new deployment, not an upgrade of a running system. Refer to [DEPLOYMENT.md](DEPLOYMENT.md) for Docker and credentials, [DATA_DICTIONARY.md](DATA_DICTIONARY.md) for exact table types, and [CANDIDATE_CONFIGURATION.md](CANDIDATE_CONFIGURATION.md) for personalization.

## 1. Start infrastructure

Clone/download this repository, create a private .env using .env.example, generate the three secret values, and start the Docker stack using the deployment guide. Verify n8n health, external Code execution and Browserless independently. Create a Baserow account or connect to your own Baserow instance.

## 2. Create empty data stores

Create these n8n Data Tables (exact names):

| Table | Template |
| --- | --- |
| Apply | [apply.template.csv](../schemas/apply.template.csv) |
| Consider | [consider.template.csv](../schemas/consider.template.csv) |
| Rejected Jobs | [rejected_jobs.template.csv](../schemas/rejected_jobs.template.csv) |
| ATS Job Queue | [ats_job_queue.template.csv](../schemas/ats_job_queue.template.csv) |
| Employer ATS Registry | [employer_ats_registry.template.csv](../schemas/employer_ats_registry.template.csv) |
| workday_employer_cooldown | [workday_employer_cooldown.template.csv](../schemas/workday_employer_cooldown.template.csv) |

Create the Baserow Job Opportunities table separately using [baserow_job_opportunities.template.csv](../schemas/baserow_job_opportunities.template.csv). Read the data dictionary for field types, select options and date formatting. Header-only CSVs contain no jobs or employer records; create columns manually if importing headers is unsupported. Do not create custom versions of n8n's automatically managed row IDs and timestamps.

## 3. Import the eleven workflows

Import each JSON file individually into your n8n project. Keep schedules unpublished until configured and tested:

- `workflows/core/COETL V1.0.public.json`
- `workflows/core/Baserow Delivery.public.json`
- `workflows/employers/Employer Discovery.public.json`
- `workflows/employers/Employer Enrichment.public.json`
- Six files under `workflows/ats/` (Ashby, BambooHR, Greenhouse, Lever, Rippling, Workable).
- `workflows/maintenance/Delete Duplicates.public.json` (manual maintenance only).

In every Data Table node, re-select the corresponding local table; the original identifiers were removed. For Baserow Delivery, select your Baserow Token credential and replace the placeholder table ID on both Baserow nodes. The fresh-install cutoffs in delivery are zero; review them if importing historical records. Keep code settings and corresponding filters synchronized.

Configure SerpAPI, Browserless, ModelScope Qwen and Zhipu GLM credentials using the deployment guide. Provider model availability, account restrictions and quota are external dependencies. Configure the candidate and review all hardcoded policies using the candidate guide. Check schedules for the intended timezone. Never execute against the fictional candidate without replacing the example evidence.

## 4. First execution

| Stage | Check before proceeding |
| --- | --- |
| Employer Discovery | Source requests succeed; normalized employers are inserted without duplicate keys. |
| Employer Enrichment | Website/career/ATS evidence is updated; unrelated registry fields remain intact. |
| ATS extraction | Run one worker; registry timestamps update and valid normalized postings enter ATS Job Queue as pending. Repeat for each provider. |
| Core scoring | Reduce the ATS intake limit temporarily for an initial test; review enabled direct sources and API budgets. Confirm input batches are scored once, responses validated, recommendations written and terminal queue statuses match outcomes. |
| Baserow Delivery | Confirm Apply and Consider records arrive with correct dates and keys. Run again and verify zero duplicate rows. |
| Maintenance | Test on a disposable table or inspect proposed duplicates before any delete operation. |

A small test should exercise at least one model fallback, confirm failed/unscored jobs are not treated as completed, and inspect cases where a batch is deferred. Do not publish until these checks are satisfactory. Restore your chosen batch settings after testing. Unpin any mock data before publishing.

## 5. Enable schedules

Review [ARCHITECTURE.md](ARCHITECTURE.md) for the original cadence. Avoid overlapping executions, adjust provider limits to your quota, and monitor the backlog. Employer Discovery uses a fixed annual Deloitte ranking source; revise it when newer rankings are available. Employer enrichment does not guarantee an ATS integration for every discovered employer.

## Validation status

The reference configuration and workflow exports were statically reviewed; the supporting Code nodes were syntax checked and the schema templates checked against exported node metadata. A full clean-install live execution of this public package has not been completed. Record the n8n/Browserless versions, sample counts, errors, and test outcomes before claiming end-to-end reproducibility.
