# Career Opportunity ETL (COETL) — V1.0

**Self-hosted job discovery, AI-assisted candidate matching and opportunity management.**

COETL is a scheduled ETL pipeline that discovers career opportunities from job boards, employer career pages and applicant tracking systems (ATS), converts them into a common schema, screens eligibility and relevance, and evaluates candidate fit using a multi-model LLM scoring engine. Qualified opportunities are delivered to Baserow for human review.

The project addresses the fragmented nature of job search data, inconsistent posting formats, duplicate listings and constrained inference budgets. It was developed around an early-career technical job search in the Canadian employment market, with an additional international remote employment pathway. Its public configuration is an illustrative starting point for adapting the system to other candidates.

**Release status:** V1.0 — December 2026. The underlying deployment has demonstrated ingestion, scoring, failover, queue reconciliation and duplicate-safe delivery. This public package includes sanitized workflows, empty database schemas, deployment configuration and setup guides; an independent clean-install end-to-end test remains outstanding.

## Key features

- **Employer discovery and enrichment:** maintains an employer registry, resolves career pages, detects ATS platforms and prioritizes employers for subsequent extraction.
- **Multi-source ingestion:** combines structured ATS requests, remote job boards, search APIs and browser-based employer-specific extraction.
- **Persistent job queue:** separates frequent posting collection from periodic, inference-intensive evaluation.
- **Structured normalization and screening:** assesses title seniority, career relevance, experience requirements, compensation, geographic eligibility and posting credibility before scoring.
- **Evidence-based AI matching:** uses documented qualifications, professional experience, personal projects and transferable skills.
- **Resilient batch inference:** supports response validation, batch restoration, sequential model failover, throttling and completeness checks.
- **Deterministic recommendation routing:** records Apply, Consider and Rejected opportunities according to scores and screening safeguards.
- **Duplicate prevention:** compares job identifiers, requisition identifiers and URLs where available; avoids repeated Baserow delivery through stable record keys.
- **Human-controlled application decisions:** retains source links, strengths and gaps. COETL does not submit applications or automatically generate cover letters.

## Architecture

```mermaid
flowchart TD
    ED[Employer Discovery] --> R[(Employer ATS Registry)]
    R --> EE[Employer Enrichment]
    EE --> R
    R --> W[Six ATS extraction workers]
    W --> Q[(ATS Job Queue)]
    W --> R
    Q --> I[Core ingestion and normalization]
    DS[Job boards and direct employer sources] --> I
    I --> F[Eligibility, relevance and trust screening]
    F --> H[Historical deduplication]
    H --> S[Batch AI scoring and fallback]
    P[Candidate Profile] --> S
    S --> C[Validation and classification]
    C --> A[(Apply)]
    C --> K[(Consider)]
    C --> J[(Rejected Jobs)]
    I -. queue reconciliation .-> O[ATS Queue Outcome Audit]
    C -. evaluated outcomes .-> O
    O --> Q
    A --> D[Baserow Delivery]
    K --> D
    D --> B[(Job Opportunities)]
    B --> U[Human review]
```

This is a logical data-flow diagram. The exact execution sequence and branching are preserved in the workflow exports.

| Component | Responsibility | Original schedule |
| --- | --- | --- |
| Employer Discovery | Find and deduplicate employers | Weekly |
| Employer Enrichment | Resolve career pages and ATS evidence | Every 15 minutes |
| ATS workers (6) | Fetch, normalize and stage jobs | Hourly, staggered |
| COETL core | Ingest, filter, score, route and acknowledge outcomes | Every 3 days |
| Baserow Delivery | Synchronize new Apply/Consider records | Hourly |
| Delete Duplicates | Explicit data maintenance | Manual |

See [Architecture](docs/ARCHITECTURE.md) for the detailed workflow and deployment diagrams, schedules and failure handling.

## Data sources and integrations

| Integration | Purpose |
| --- | --- |
| Remotive, Himalayas | Remote job discovery |
| SerpAPI Google Jobs | Targeted job searches across career families and regions |
| Ashby, BambooHR, Greenhouse, Lever, Rippling, Workable | Registry-driven ATS extraction workflows |
| Workday | Browserless-assisted employer-specific extraction and cooldown tracking |
| SuccessFactors, government, education, energy and other employer portals | Direct API and HTML ingestion |
| Y Combinator, a16z | Startup job discovery |
| Deloitte rankings, StartupsNorth | Employer discovery and registry growth |

The V1.0 baseline includes both the original direct Lever source in the core and the previously existing registry-driven Lever worker. The subsequent Lever migration and Employer Import workflow are outside this release.

Source access, listing completeness, APIs and ATS schemas can change; integrations require periodic maintenance.

## AI scoring and recommendations

Eligible jobs are grouped into up to six batches, with stable job and batch identities and adaptive description limits. The evaluator uses the same evidence-based scoring instructions across four sequential model paths.

| Order | Model | Provider |
| ---: | --- | --- |
| 1 | Qwen/Qwen4-35B-A3B | ModelScope |
| 2 | GLM-4.7-Flash | Zhipu AI |
| 3 | Qwen/Qwen3.8-Flash-Next | ModelScope |
| 4 | Qwen/Qwen3.8-27B | ModelScope |

A provider error or invalid response can trigger restoration of the original batch and fallback to the next model. Consolidation checks batch completeness before classification. Exhausting the final model path stops scoring rather than manufacturing results. Multiple models on one provider can share quota and capacity; failover does not guarantee availability.

| Scoring dimension | Weight |
| --- | ---: |
| Technical fit | 40 |
| Role fit | 20 |
| Experience fit | 20 |
| Background fit | 20 |
| **Total** | **100** |

The parser uses default thresholds of 75 for Apply and 55 for Consider, with an early-career exception and additional eligibility, trust and review safeguards. A score is a prioritization estimate, not a probability of receiving a job offer. Confirmed policy conflicts may override a high score.

The original candidate policy prioritizes early-career data, analytics and adjacent technical roles, targeted Canadian regions and explicitly eligible international remote employment. Some filters and sources retain hardcoded geographic, salary and career criteria. Adapting the candidate profile alone will not change all policy gates; follow the [Candidate Configuration guide](docs/CANDIDATE_CONFIGURATION.md).

## Observed execution results

The following results were recorded during development and production testing in December 2026. They describe historical runs, not benchmark results or a guarantee of future throughput.

| Test | Observed result |
| --- | --- |
| Batch scoring | 60/60 jobs evaluated; 6/6 batches validated |
| Multi-provider failover | 50 jobs evaluated by Qwen and 10 by GLM in the same run |
| Recommendation routing | 3 Apply, 26 Consider, 31 Rejected |
| Baserow delivery | 29 opportunities delivered; immediate repeat created zero additional rows |
| Later fallback test | 32/32 jobs across six batches; third model recovered two batches (10 jobs) |
| ATS queue reconciliation | 200 selected records updated to processed in a pre-publication test |

The core can retrieve up to 200 pending ATS queue entries per run, in addition to direct sources. The queue intake limit is separate from the number of jobs that pass filters or can be scored within provider constraints.

## Repository structure

```text
Career Opportunity ETL V1.0/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── README.md
├── Screen_Shots/
├── config/
│   └── candidate_profile.template.js
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CANDIDATE_CONFIGURATION.md
│   ├── DATA_DICTIONARY.md
│   ├── DEPLOYMENT.md
│   └── SETUP.md
├── schemas/
│   ├── apply.template.csv
│   ├── ats_job_queue.template.csv
│   ├── baserow_job_opportunities.template.csv
│   ├── consider.template.csv
│   ├── employer_ats_registry.template.csv
│   ├── rejected_jobs.template.csv
│   └── workday_employer_cooldown.template.csv
└── workflows/
    ├── core/          # Core scoring and Baserow Delivery
    ├── employers/     # Employer Discovery and Enrichment
    ├── ats/           # Six ATS workers
    └── maintenance/   # Delete Duplicates
```

The release contains 11 workflow exports (300 nodes across the exports), seven empty table templates, an illustrative candidate profile and a Docker reference deployment. Production employer records, job history and credentials are intentionally excluded.

See [project screenshots](Screen_Shots/) for development and deployment examples.

## Getting started

### Prerequisites

- Docker Engine or Docker Desktop with Docker Compose v2.
- Access to SerpAPI, the configured model providers and a Baserow instance.
- Network access to job sources and container image registries.

The reference stack runs n8n 3.4.4, matching external task runners and a configurable Browserless Chromium image. Baserow and AI inference are external services; their availability and account quotas are not guaranteed.

### Installation overview

1. Clone or download the repository.
2. Copy `.env.example` to a private `.env` and generate the required independent secrets.
3. Start the Docker services and verify n8n, task runners and Browserless.
4. Create the six n8n Data Tables and the Baserow Job Opportunities table using the supplied schema templates.
5. Import the 11 public workflows and reselect local tables and credentials.
6. Customize the candidate, employment criteria, source queries and schedules.
7. Run small source, scoring, queue and delivery tests before publishing.

For complete instructions, use these guides:

| Guide | Purpose |
| --- | --- |
| [Setup and first run](docs/SETUP.md) | Installation order, table mapping, workflow import and test checklist |
| [Docker deployment](docs/DEPLOYMENT.md) | Environment setup, local access, credentials, security and service tests |
| [Data dictionary](docs/DATA_DICTIONARY.md) | Table schemas, field types and destination mapping |
| [Candidate configuration](docs/CANDIDATE_CONFIGURATION.md) | Personalization and independent policy gates |
| [Architecture](docs/ARCHITECTURE.md) | Engineering design, schedules and integration details |

## Technology stack

| Layer | Technology |
| --- | --- |
| Orchestration | Self-hosted n8n |
| Infrastructure | Linux, Docker, external task runners |
| Transformation | JavaScript, REST APIs, HTTP and HTML parsing |
| Browser extraction | Browserless / Chromium |
| Inference | OpenAI-compatible interfaces, ModelScope, Zhipu AI |
| Persistent state | n8n Data Tables and persistent n8n volume |
| Review interface | Baserow |
| Version control | GitHub |

## Limitations and future development

- Provider quotas, network errors and rate limits can defer scoring or stop an execution.
- Source-specific integrations and fixed annual employer directories require maintenance.
- Heuristic screening may exclude viable jobs and model scores may vary across providers.
- Posting trust assessments cannot guarantee legitimacy, availability or application eligibility.
- Generalize hardcoded eligibility, career and compensation policies into shared configuration.
- Expand registry-based coverage for additional ATS platforms and custom career sites.
- Improve operational telemetry, backlog monitoring, stale-posting detection and automated regression tests.
- Complete an independent fresh-install validation of this public package.

## Security and responsible use

Keep API keys in n8n credentials and deployment secrets in a private environment file. Use the anonymized template rather than publishing a real candidate profile. Review execution retention, data access, network-level restrictions and provider data policies. Treat job postings as untrusted input and verify the actual employer application page, eligibility and compensation before taking action.

The public exports exclude production data and credentials. The Docker reference enables n8n SSRF protection, uses external runners, and binds the editor to localhost by default. Additional browser egress controls and secure access configuration are needed for a remote deployment.

## License

This repository is publicly visible. A project reuse license has not yet been selected. Third-party platforms, data and APIs remain subject to their respective terms.
