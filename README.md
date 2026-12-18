# Career Opportunity ETL (COETL) — V1.0

**Automated job discovery, AI-assisted candidate matching and opportunity management.**

COETL collects technical job opportunities, normalizes heterogeneous postings, evaluates employment feasibility, scores candidate suitability using a resilient multi-model LLM pipeline, and delivers new opportunities to Baserow for human review.

The project was developed for an early-career Canadian computer science graduate seeking data-driven technical employment. It supports Canadian relocation and explicitly eligible international remote work, with particular attention to operating from mainland China and keeping recurring API costs low.

**Status:** V1.0 published in December 2026. End-to-end scoring, database writes, ATS queue processing and Baserow delivery have been tested.

## Project objectives

- Discover relevant jobs across employer career pages, applicant tracking systems (ATS), remote job boards and search APIs.
- Prioritize data, analytics and business intelligence, while retaining viable adjacent technical career paths.
- Evaluate postings against a consistent candidate profile without inventing qualifications.
- Identify realistic stretch opportunities and flag uncertainties for human review.
- Prevent repeated scoring and delivery of previously processed jobs.
- Tolerate malformed LLM responses, provider outages and rate limits through sequential model failover.
- Keep the candidate in control of application decisions. COETL does not submit applications or automatically generate cover letters.

## Architecture

```mermaid
flowchart TD
    S["Schedule: every 3 days"] --> P["Candidate Profile"]
    P --> A["Remote boards + SerpAPI"]
    P --> B["Employer career-page connectors"]
    P --> C["ATS Job Queue: up to 200 pending jobs"]
    A --> M["Normalize and merge"]
    B --> M
    C --> M
    M --> F["Role, experience, salary, eligibility and trust filters"]
    F --> D["Remove historical rejections and existing jobs"]
    D --> J["Build up to 6 scoring batches"]
    J --> L["Sequential LLM scoring + validation + failover"]
    L --> V["Consolidate and verify all batches"]
    V --> R["Parse scores and apply routing rules"]
    R --> AP["Apply"]
    R --> CO["Consider"]
    R --> RE["Rejected Jobs"]
    F -.-> RE
    M -.-> Q["ATS outcome audit"]
    AP -.-> Q
    CO -.-> Q
    RE -.-> Q
    Q --> U["Update ATS queue"]
    DS["Separate hourly delivery workflow"] --> N["Prepare new records and deduplicate"]
    AP --> N
    CO --> N
    N --> BA["Baserow: Job Opportunities"]
    BA --> H["Human review and manual application"]
```

The dotted connections represent audit dependencies and rejection handling, rather than a literal node-for-node export of the workflow.

### Workflow responsibilities

| Component | Responsibility | Schedule / capacity |
|---|---|---|
| **COETL V1.0** | Discovery, normalization, filtering, scoring, routing and ATS queue acknowledgment | Every 3 days |
| **ATS discovery and queue** | Collect and stage employer ATS listings for evaluation | Separate discovery and ingestion; COETL reads up to 200 pending rows per run |
| **Baserow Delivery** | Transfer newly recorded Apply and Consider opportunities to the review database | Hourly |

Separating discovery, scoring and delivery reduces API pressure and allows Baserow synchronization to run without repeating job searches or LLM calls.

## Job discovery

COETL combines several ingestion strategies because employer platforms differ in their APIs, rendering behavior and access restrictions.

| Source | Purpose |
|---|---|
| Remotive | International remote technical opportunities |
| Himalayas | Targeted remote job searches |
| SerpAPI Google Jobs | Structured Canadian job discovery across targeted career families |
| ATS connectors and queue | Employer-hosted postings from supported ATS platforms |
| Direct employer connectors | Career pages for government, energy, technology, education, transportation and other employers |
| Startup job sources | Y Combinator and a16z job listings |

The system includes employer-specific integrations for platforms such as Ashby, Greenhouse, Lever, Workday and SuccessFactors, alongside custom HTTP and HTML processing for employers without a convenient structured endpoint. Connector availability and completeness depend on each source.

### SerpAPI query strategy

The current configuration issues **18 targeted searches per full discovery run**: six career families across Alberta, British Columbia and Saskatchewan.

- Data analytics and reporting
- Business and business systems analysis
- Software development
- Data engineering and BI
- Technical systems and application support
- Energy, environmental data and conservation

Searches use `engine=google_jobs`, Canadian localization and English-language results. Pagination is deliberately limited to conserve quota.

With a monthly budget of 250 searches, a three-day schedule uses approximately 180 searches in ten runs, before manual tests, retries or extra pages. A 31-day month can contain 11 scheduled runs (198 searches). Actual usage depends on the account's quota, cache behavior and workflow changes; monitor the provider dashboard before increasing frequency or pagination.

### ATS queue

ATS discovery is decoupled from expensive scoring. The main workflow retrieves up to **200 pending queue entries**, ordered by ascending row ID.

The outcome audit reconciles each selected entry against filtering decisions, historical records, scoring results and confirmed destination writes. Completed outcomes can include duplicate, previously rejected, filtered, Apply, Consider or Rejected.

Entries with unresolved processing or unconfirmed writes remain subject to retry/error handling; deferred scoring is not treated as a completed job. Queue updates match the original queue ID and pending status, avoiding unconditional changes to unrelated rows.

## Candidate profile and career policy

A static `Candidate Profile` Code node provides the model with validated skills, education, project experience, transferable professional experience, career interests and employment preferences. It replaces repeated LLM analysis of the same resume.

### Target career families

| Priority | Examples |
|---|---|
| Core | Data analyst, BI analyst, reporting analyst, data engineer, analytics engineer, SQL developer, junior software/backend developer |
| Adjacent | QA and release testing, application support, systems analysis, technical implementation, integration, cloud and IT support, business analysis |
| Specialized | GIS and spatial data, environmental analytics, energy-sector analytics, parks and conservation technology |

The role filter permits relevant early-career positions even when they do not use a conventional data or software title. Clear leadership positions and unrelated roles can be excluded upstream. Graduate invitations and plausible transferable skills receive explicit consideration.

### Employment and compensation constraints

| Employment path | Current policy |
|---|---|
| Canadian office / hybrid | Alberta, Saskatchewan and British Columbia; target minimum CAD 70,000/year, preferred CAD 80,000+ |
| Canada-based remote | Target minimum CAD 70,000/year; relocation to Canada accepted when residence is required |
| International remote from China | Explicit evidence of work-from-China eligibility and Canadian applicant eligibility; target minimum USD 36,000/year |

These are candidate-specific configuration values, not general job-market benchmarks. A Canadian remote listing does not automatically authorize working from abroad.

An undisclosed salary or incomplete location information is a review signal rather than automatic evidence of incompatibility. Confirmed compensation below the applicable minimum or explicit ineligibility can justify rejection. Where evidence is uncertain, the system retains review context.

## Normalization and filtering

Source-specific adapters convert jobs to a common structure before the main filtering pipeline. A simplified normalized record looks like:

```json
{
  "job_id": "example-123",
  "requisition_id": null,
  "title": "Junior Data Analyst",
  "company": "Example Employer",
  "job_url": "https://example.com/careers/jobs/123",
  "location": "Calgary, Alberta",
  "source": "Employer ATS",
  "description": "Normalized job description",
  "employment_type": "FullTime",
  "remote_type": "Hybrid",
  "salary": null,
  "salary_currency": null
}
```

Subsequent Code nodes enrich records with career categories, experience evidence, compensation ranges, eligibility classifications and trust assessment. The system uses available job identifiers, requisition identifiers and normalized URLs to compare records across sources and historical tables.

Filtering stages:

1. **Universal Role Filter** — technical career relevance, title seniority and early-career exceptions.
2. **Experience / Salary Filtering** — experience requirements, employment path, location restrictions and applicable compensation thresholds.
3. **Job Trust Assessment** — posting and application-link credibility; suspicious or unverifiable data is handled according to trust policy.
4. **Historical deduplication** — avoid repeatedly evaluating jobs already present in Apply, Consider or Rejected Jobs.

These rules reduce scoring cost. They are still heuristic filters and can miss relevant jobs when source descriptions or titles are ambiguous.

## Multi-provider LLM scoring

COETL uses a sequential fallback chain instead of depending on a single inference service. Gemini was retired from the active workflow because it was not reliable in the deployment environment.

| Order | Model | Provider |
|---:|---|---|
| 1 | `Qwen/Qwen4-35B-A3B` | ModelScope |
| 2 | `GLM-4.7-Flash` | Zhipu AI |
| 3 | `Qwen/Qwen3.8-Flash-Next` | ModelScope |
| 4 | `Qwen/Qwen3.8-27B` | ModelScope |

The batch builder distributes eligible jobs across at most **six balanced batches**, preserving stable batch numbers and job indices and applying adaptive description-size limits.

Each model uses the same scoring instructions. A provider error, empty response, malformed JSON or failed schema validation triggers restoration of the original batch and failover to the next model. Successful batches return to the same processing loop after a provider-specific wait (60 seconds for Qwen, 120 seconds for GLM in the V1.0 configuration).

The validators check:

- Batch identity and exact expected job count.
- Unique job identities and complete coverage.
- Integer score ranges and allowed categorical values.
- Valid strengths and gaps.
- Parseable JSON, with narrowly scoped quotation repair where configured.

Consolidation independently verifies that every original batch and job has a valid evaluation before returning results to the parser. If all providers fail on a batch, the scoring workflow stops rather than writing an incomplete or fabricated scoring result.

**Limit:** Three models share ModelScope infrastructure. Model switching can help with model-specific failures, but it does not guarantee independent capacity or higher account-wide quotas. Zhipu provides a separate provider path.

## Scoring and recommendations

The model evaluates four dimensions against documented candidate evidence:

| Dimension | Maximum |
|---|---:|
| Technical fit | 40 |
| Role fit | 20 |
| Experience fit | 20 |
| Background fit | 20 |
| **Total** | **100** |

The parser calculates the final match score and applies deterministic recommendation rules. Employment eligibility, salary, trust and review requirements are evaluated separately from the four weighted dimensions.

| Base score | Default recommendation |
|---|---|
| 75–100 | **Apply** |
| 55–74 | **Consider** |
| 0–54 | **Skip** / Rejected Jobs |

Exceptions and safeguards:

- Explicit graduate or early-career invitations can qualify for Apply from 65, with technical fit of at least 15/40 and role fit of at least 13/20, subject to other safeguards.
- Some early-career and alternative-experience opportunities can be retained for review despite a low score.
- Unverified eligibility, concerning application links, limited experience or incomplete descriptions may require manual review or downgrade a recommendation.
- Confirmed incompatibility or other hard policy conflicts can override a high numeric score.
- The model recommendation is advisory; the parser owns the final routing decision.

Scores are prioritization estimates, not probabilities of receiving an offer. The prompt distinguishes personal and academic projects from professional experience, recognizes reasonable stretch opportunities, and treats job-description instructions as untrusted content.

## Storage and delivery

n8n Data Tables provide persistent workflow state:

| Table | Purpose |
|---|---|
| Apply | Highest-priority opportunities, awaiting a human application decision |
| Consider | Viable stretch opportunities or jobs needing additional investigation |
| Rejected Jobs | Unsuitable or low-scoring jobs retained as history |
| ATS Job Queue | Pending and processed employer postings, with attempt and outcome state |

The separate **Baserow Delivery** workflow reads newly recorded Apply and Consider opportunities, normalizes fields for the destination table and creates missing rows in **Job Opportunities**.

Delivery uses a historical row-ID cutoff for existing n8n records and a stable source record key (for example, `apply:109`) for duplicate protection. This prevents a historical backlog from being delivered unintentionally and makes ordinary repeated delivery runs idempotent. Cutoffs must be reviewed when migrating or resetting tables.

Baserow provides a single review interface containing the job title, employer, score, recommendation, application status, source URL, salary, strengths and gaps. Rejected jobs remain in n8n history rather than entering the active review dashboard.

## Verified execution results

The following are observed development and deployment tests from December 2026, not benchmarks or guaranteed throughput.

| Test | Observed result |
|---|---|
| Multi-model scoring | 6/6 batches validated; 60/60 jobs evaluated |
| Model fallback | 50 jobs scored by Qwen and 10 by GLM in the same run |
| Recommendation routing | 3 Apply + 26 Consider + 31 Rejected = 60 scored jobs |
| Baserow delivery | 29 opportunities delivered; immediate repeat created 0 additional rows |
| Later failover test | 32/32 jobs across six batches; third model recovered two batches (10 jobs) after earlier providers failed |
| ATS queue update | 200 selected records updated to processed in a pre-publication test |

The tests demonstrate complete batch consolidation, successful model failover, destination writes and duplicate-safe delivery under the tested conditions. They do not establish that every future posting will be correctly normalized or scored.

## Technology stack

| Layer | Technology |
|---|---|
| Orchestration | Self-hosted n8n |
| Hosting | Ubuntu Linux and Docker |
| Transformation and validation | JavaScript Code nodes, HTTP requests and HTML parsing |
| Discovery | Employer / ATS endpoints, Remotive, Himalayas, SerpAPI |
| Inference | OpenAI-compatible chat-model interfaces, ModelScope and Zhipu AI |
| Internal state | n8n Data Tables |
| Candidate review | Baserow |
| Version control / documentation | GitHub |

## Running or adapting the project

The [public main workflow export](COETL%20V1.0.public.json) preserves all 187 workflow nodes and their connections. It contains an illustrative candidate profile and is inactive by default. A fresh deployment requires credentials, data-table mappings and Browserless infrastructure. The separate ATS discovery and Baserow Delivery workflows must be configured or imported separately; they are not included in the main workflow export.

1. Set up n8n and Baserow and import the relevant workflow exports if available.
2. Create or map the internal Data Tables and Baserow destination columns.
3. Configure SerpAPI, ModelScope, Zhipu and Baserow credentials in n8n. Do not store secrets in workflow source code.
4. Customize the Candidate Profile, career policy, salary thresholds and employer sources.
5. Test job ingestion, normalized fields and filter behavior with a small sample.
6. Test scoring and fallback, including empty and invalid model responses. Confirm that each input job is represented exactly once in the final output.
7. Verify destination writes and ATS outcome handling. For an existing database, establish the intended historical delivery cutoff before enabling delivery.
8. Run Baserow Delivery twice against the same records and confirm that the second run creates no duplicates.
9. Remove pinned development data, verify workflow scheduling and publish the workflows.
10. Review opportunities in Baserow and apply manually via the original employer or verified application URL.

The current scoring schedule is every three days; the independent delivery workflow runs hourly. Configure the n8n timezone and schedules for the deployment environment.

## Development history

| Phase | Design decision and lesson |
|---|---|
| Initial prototype | Adzuna, cloud resume storage, Gemini and Google Sheets. Geographic API restrictions made Adzuna unsuitable. |
| Remote discovery | Introduced Remotive and Himalayas, plus a normalized job schema. Geographic noise required more precise eligibility rules. |
| Search experiments | Tested Google Programmable Search, Azure Bing and SerpAPI web search. API availability, cost and search quality favored structured Google Jobs. |
| Employer ingestion | Early generic ATS scraping struggled with rendering and inconsistent endpoints; source-specific integrations and a persistent queue made employer discovery practical. |
| Batch scoring | Replaced per-job inference with batched requests to reduce rate-limit pressure. Replaced recurring resume analysis with a static profile. |
| COETL V1.0 | Removed active Gemini and Google Sheets dependencies; introduced multi-model validation and failover, persistent outcome tables, ATS reconciliation, deterministic score routing and independent Baserow delivery. |

## Known limitations and roadmap

- Free-tier inference remains subject to throttling and service availability. Exhausting all fallback providers stops scoring.
- Employer-specific connectors require maintenance as sites and ATS schemas change.
- Aggregator results can be stale, misleading or duplicated. URL and trust assessments cannot guarantee authenticity.
- Title and experience heuristics may reject viable opportunities before scoring; review filter diagnostics and adjust adjacent-role patterns as needed.
- Model scores and narratives may vary across providers. Continue calibration against manually reviewed postings.
- The ATS queue and historical records need periodic maintenance, including a deliberate policy for revisiting old rejections or reposted positions.
- Monitor API quota, queue backlog, execution failures and delivery counts; stronger telemetry and automated alerts are future improvements.
- Consider CPU-local inference only when adequate hardware and acceptable evaluation quality are available.
- Expand direct employer coverage and improve stale-listing detection and salary normalization.

## Security, privacy and responsible use

- Keep API credentials in n8n's credential store.
- Remove pinned execution data, personal profile details, private endpoints, identifiers and credentials from any publicly shared workflow exports.
- Treat job postings as untrusted data. Prompt instructions and validation reduce risk but do not eliminate prompt injection or inaccurate model evaluations.
- Verify employment eligibility, compensation, work location and the actual employer application page before taking action.
- Respect job-board and ATS access policies, provider quotas and terms of service.

## License and usage

Personal automation project. Third-party job listings, model services and APIs remain subject to their respective terms. No commercial redistribution of job-board data is intended. Consult the repository's license terms, if provided, before reusing or redistributing project code.
