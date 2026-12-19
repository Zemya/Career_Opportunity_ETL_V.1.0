# COETL V1.0 architecture

Career Opportunity ETL is a scheduled job-discovery, normalization, evidence-based matching and delivery pipeline. The public release is the baseline before the later migration of the core's hardcoded Lever list into the registry. It includes the original independent Lever ATS worker as well as the direct source chain in the core.

## Data flow

```mermaid
flowchart TD
    A[Employer Discovery] --> R[(Employer ATS Registry)]
    R --> E[Employer Enrichment]
    E --> R
    R --> W[Six scheduled ATS workers]
    W --> R
    W --> Q[(ATS Job Queue)]
    Q --> M[COETL core ingestion]
    D[Direct job sources and employer portals] --> M
    B[Browserless Workday extraction] --> M
    M --> F[Role, eligibility, salary and trust screening]
    F --> H[Historical record deduplication]
    H --> S[Batch scoring and model failover]
    P[Candidate Profile] --> S
    S --> V[Validation and deterministic classification]
    V --> X[(Apply)]
    V --> Y[(Consider)]
    V --> Z[(Rejected Jobs)]
    F --> Z
    M --> U[ATS Queue Outcome Audit]
    V -. scoring and stored outcomes .-> U
    U --> Q
    X --> L[Baserow Delivery]
    Y --> L
    L --> T[(Baserow Job Opportunities)]
```

The diagram represents logical data dependencies, not exact n8n canvas connections. In the core, Merge3 branches to Universal Role Filter and ATS Queue Outcome Audit; the latter reconciles queue rows against available execution outcomes and records before updating the queue. Preserve the exported execution order and verify terminal status changes against actual results. A separate Workday cooldown table supports source-specific retry control.

## Workflows and cadence

| Workflow | Responsibility | Exported cadence |
| --- | --- | --- |
| Employer Discovery | Collect employer candidates from Deloitte and StartupsNorth, normalize and deduplicate | Weekly |
| Employer Enrichment | Resolve career pages and detect ATS evidence | Every 15 minutes |
| ATS – Greenhouse | Registry-based job extraction | Hourly, minute 00 |
| ATS – Ashby | Registry-based job extraction | Hourly, minute 10 |
| ATS – Lever | Registry-based job extraction | Hourly, minute 20 |
| ATS – BambooHR | Registry-based job extraction | Hourly, minute 30 |
| ATS – Workable | Registry-based job extraction | Hourly, minute 40 |
| ATS – Rippling | Registry-based job extraction | Hourly, minute 50 |
| COETL V1.0 | Direct source ingestion plus queued ATS jobs, screening, scoring, persistence and audit | Every 3 days, 05:00 |
| Baserow Delivery | Deliver new Apply/Consider records to the application tracker | Hourly |
| Delete Duplicates | Explicit maintenance operation | Manual |

The schedules are the exported values, not a recommended universal SLA. Actual execution depends on timezone, available employers, API quota, failures and concurrency.

## AI scoring

The core builds at most six scoring batches and uses sequential fallbacks:

1. Basic LLM Chain1 — Qwen/Qwen4-35B-A3B (ModelScope)
2. Basic LLM Chain — GLM-4.7-Flash (Zhipu)
3. Basic LLM Chain2 — Qwen/Qwen3.8-Flash-Next (ModelScope)
4. Basic LLM Chain3 — Qwen/Qwen3.8-27B (ModelScope)

Validation, original-batch restoration and throttling paths protect scoring consistency. The last chain and validator stop the execution on failure in this baseline. Multiple models on one provider may share quotas; failovers cannot guarantee availability. The parser checks structured results and combines technical fit (40), role fit (20), experience fit (20) and background fit (20), plus deterministic routing rules. The core retrieves up to 200 pending ATS rows per execution (fetched in ascending row ID order) in addition to direct sources; the intake limit and scoring capacity are distinct.

Apply means a recommended opportunity for human review. Consider means further review is appropriate. Rejected records document excluded or low-fit opportunities. The system does not submit job applications.

## Runtime

```mermaid
flowchart LR
    UI[Local browser] --> N[n8n]
    N <--> R[External task runners]
    N <--> B[Browserless]
    N <--> V[(Persistent n8n volume)]
    N <--> J[Job APIs and employer sites]
    B <--> J
    N <--> A[AI providers]
    N --> D[Baserow]
```

The Compose reference runs n8n, the external runners and Browserless. It does not bundle Baserow or AI model hosting. Only n8n is exposed to the host by default, bound to loopback. All provider credentials, private candidate data, database contents and deployment secrets belong to the individual installation.

## Known boundaries

Employer detection is dependent on source coverage and available career-page evidence; unsupported ATS types and custom portals may require additional adapters. Workday extraction is browser-based and can fail if a site changes. Static exchange rates, region filters and role policies require review. Source API quotas and provider rate limits can delay work. This public baseline is not a clean-install-tested turnkey product; see [SETUP.md](SETUP.md).
