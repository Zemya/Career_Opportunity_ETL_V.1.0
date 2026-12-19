# COETL V1.0 data dictionary

This describes the pre-Lever-migration release. The six n8n schemas are extracted from cached column definitions in the workflow exports, not from production records. All available writer definitions agree. Baserow types below are recommended from the delivery payload, not a verified export of a Baserow database schema.

## Setup

1. Create the six n8n Data Tables using the exact names below. Use the CSV headers as column lists; if your instance accepts header-only CSVs, you can import them, then verify each type against this dictionary. Otherwise create the columns manually.
2. n8n automatically supplies row ID and creation/update timestamps; do not add copies as custom columns.
3. Keep nullable values unset until a workflow supplies them. Do not globally default unknown values to false or zero. In particular, the registry distinguishes unknown region from false; employer discovery populates active and priority, and ATS writers initialize pending status and attempt counts.
4. Create a Baserow table called Job Opportunities using the recommended fields below, attach credentials and choose your own Baserow table ID on both delivery nodes.
5. Re-select each local Data Table on every imported workflow node before running. Check mappings, especially automatic mapping. The public exports intentionally do not carry live table IDs.

n8n types: String = string; Number = number; Boolean = boolean; Date = dateTime (date/time).

## n8n Data Tables

### Apply

Highest-priority candidate opportunities.

Template: `schemas/apply.template.csv`

| Column | n8n type |
|---|---|
| `title` | string |
| `company` | string |
| `salary` | string |
| `location` | string |
| `match_score` | number |
| `strengths` | string |
| `gaps` | string |
| `cover_letter` | string |
| `job_url` | string |
| `source` | string |
| `applied` | string |
| `applied_date` | dateTime |
| `notes` | string |
| `date_added` | dateTime |
| `requisition_id` | string |

### Consider

Opportunities retained for further human review.

Template: `schemas/consider.template.csv`

| Column | n8n type |
|---|---|
| `title` | string |
| `company` | string |
| `salary` | string |
| `location` | string |
| `match_score` | number |
| `strengths` | string |
| `gaps` | string |
| `cover_letter` | string |
| `job_url` | string |
| `source` | string |
| `applied` | string |
| `applied_date` | dateTime |
| `notes` | string |
| `date_added` | dateTime |
| `requisition_id` | string |

### Rejected Jobs

Rejected classifications and credibility audit fields.

Template: `schemas/rejected_jobs.template.csv`

| Column | n8n type |
|---|---|
| `title` | string |
| `company` | string |
| `location` | string |
| `match_score` | number |
| `strengths` | string |
| `gaps` | string |
| `cover_letter` | string |
| `job_url` | string |
| `source` | string |
| `applied` | string |
| `applied_date` | string |
| `notes` | string |
| `date_added` | dateTime |
| `requisition_id` | string |
| `salary` | string |
| `trust_score` | number |
| `trust_status` | string |
| `trust_reasons` | string |

### ATS Job Queue

Persistent normalized ATS records and processing state.

Template: `schemas/ats_job_queue.template.csv`

| Column | n8n type |
|---|---|
| `job_key` | string |
| `employer_key` | string |
| `company` | string |
| `title` | string |
| `job_url` | string |
| `source` | string |
| `payload_json` | string |
| `status` | string |
| `queued_at` | dateTime |
| `processed_at` | dateTime |
| `attempt_count` | number |
| `last_error` | string |

### Employer ATS Registry

Discovered employers, board configuration and retrieval bookkeeping.

Template: `schemas/employer_ats_registry.template.csv`

| Column | n8n type |
|---|---|
| `employer_key` | string |
| `company` | string |
| `website` | string |
| `careers_url` | string |
| `industry` | string |
| `city` | string |
| `province` | string |
| `priority` | number |
| `preferred_region` | boolean |
| `ats_type` | string |
| `board_token` | string |
| `api_url` | string |
| `discovery_source` | string |
| `discovery_url` | string |
| `discovery_category` | string |
| `discovery_year` | number |
| `discovery_score` | number |
| `discovery_rank` | number |
| `directory_job_count` | number |
| `directory_count_checked` | dateTime |
| `profile_checked_at` | dateTime |
| `hiring_signal` | string |
| `integration_status` | string |
| `active` | boolean |
| `last_checked` | string |
| `job_count` | string |
| `consecutive_failures` | number |
| `notes` | string |

### workday_employer_cooldown

Workday tenant availability, retry timing and restriction state.

Template: `schemas/workday_employer_cooldown.template.csv`

| Column | n8n type |
|---|---|
| `tenant` | string |
| `company` | string |
| `last_attempt` | dateTime |
| `last_success` | dateTime |
| `status` | string |
| `http_status` | number |
| `retry_after` | string |
| `cooldown_until` | dateTime |
| `restriction_reason` | string |
| `consecutive_failures` | number |

**Compatibility details**

- Employer ATS Registry: `last_checked` and `job_count` are strings in this release, even though the latter represents a count. Preserve these types for exact replication.
- Apply and Consider: `applied_date` is dateTime. Rejected Jobs: `applied_date` is string. This reflects the actual V1.0 writer schemas.
- ATS Job Queue: `payload_json` is serialized JSON stored as a string, not an object field. Jobs enter with pending status, and the evaluator updates processing metadata only after reconciliation.
- Workday cooldown: `tenant` is the matching key; registry uses `employer_key`, queue deduplicates by `job_key`, classifications deduplicate by `job_url`. These are workflow-managed matching rules, not database constraints.

## Baserow — Job Opportunities

Template: `schemas/baserow_job_opportunities.template.csv`

Create the editable fields listed here, preserving exact names. Set title as the primary field. Do not use automatically generated date fields for date_added/applied_date because the delivery node writes their values.

| Column | Recommended Baserow field type |
|---|---|
| `title` | text |
| `company` | text |
| `salary` | text |
| `location` | text |
| `match_score` | number |
| `recommendation` | single select |
| `applied` | single select |
| `job_url` | URL |
| `strengths` | long text |
| `gaps` | long text |
| `cover_letter` | long text |
| `source` | text |
| `requisition_id` | text |
| `date_added` | date with time |
| `applied_date` | date only |
| `notes` | long text |
| `record_key` | text |

- recommendation choices: Apply, Consider.
- applied choices: Pending, Applied, Review, Interview, Offer, Rejected, Withdrawn.
- date_added: enable Include time; delivery sends an ISO timestamp.
- applied_date: disable Include time; delivery sends YYYY-MM-DD or null.
- match_score: number (integer display is sufficient).
- record_key: stable delivery identifier; retain it for deduplication.
- For a new installation, leave every table empty. Do not import production rows. The Baserow Delivery public copy uses zero row-ID cutoffs.

## Verification

Field names and n8n types were checked across all available cached writer schemas. The Baserow field configuration is inferred from its output mapping and date/status logic. CSV files contain only headers. Live import and clean-instance execution have not been tested.
