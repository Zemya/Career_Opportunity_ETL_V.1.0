# Candidate configuration

The public COETL V1.0 export includes an illustrative candidate profile. The matching template in [config/candidate_profile.template.js](../config/candidate_profile.template.js) is the complete JavaScript for the existing Candidate Profile Code node. It contains fictional qualification evidence and the original example search policy. It is not a new workflow, a credential file or a module that n8n reads from disk automatically.

## Customize the existing node

1. Import `workflows/core/COETL V1.0.public.json`.
2. Open the **Candidate Profile** node. Its Code mode is Run Once for All Items (JavaScript).
3. Replace the example evidence in that node with your own verified information. The separate template is a readable reference; you can copy the edited whole template into the node if preferred.
4. Preserve the existing field names and data shapes, and return one item containing the profile.
5. Run the node manually and inspect its output. Keep any private completed profile outside the public repository.

| Field | Expected shape and purpose |
| --- | --- |
| candidate_summary | String: concise background and target career |
| strong_skills | Array of strings: demonstrated skills |
| technical_foundations | Array of strings: coursework or foundational knowledge |
| unverified_skills | Array of strings: skills lacking supporting evidence |
| project_experience | Array of objects with project, type, description and skills (array of strings) |
| professional_experience_summary | String: verified employment history |
| transferable_experience | Array: relevant transferable experience |
| experience_level | String: actual career stage |
| education | String: documented education |
| certifications | Array: verified credentials |
| target_job_titles, search_keywords | Arrays of strings |
| employment_paths | Object: enabled paths, work eligibility, geography and compensation |
| industry_preferences | Array of objects: priorities, industries, sectors and descriptions |
| scoring_guidelines | Array of strings: evaluation constraints |
| work_preferences | String: summary of employment policy |
| work_preferences_structured | Object: matching structured employment policy |
| profile_source, profile_version | Strings: provenance and version |

Do not include identity documents, home addresses, personal contact details, API keys, or confidential employer data. Model requests transmit the relevant profile fields to the selected model provider; review its data policy before supplying sensitive details. Keep professional and personal project evidence distinct. Use empty arrays for unavailable evidence instead of inventing qualifications.

## V1.0 search policy and its limits

The release retains a tailored example policy: early-career technical roles, Canadian relocation/remote employment and an international remote route requiring verified eligibility to work from China. The illustrative salary floors are CAD 70,000/year for eligible Canadian roles and USD 36,000/year for the international route. Alberta, British Columbia and Saskatchewan are the preferred in-person/hybrid regions in the candidate policy. Some source-level screens are broader, so downstream screening remains necessary.

This baseline does **not** load all search policy from Candidate Profile. For a different region, work authorization, occupation, experience level or compensation target, review the following independent constraints before running:

| Area | Workflow / node |
| --- | --- |
| Candidate evidence and preferences | Core: Candidate Profile |
| Model instructions and score criteria | Core: Basic LLM Chain1, Basic LLM Chain, Basic LLM Chain2, Basic LLM Chain3 |
| Title relevance and seniority | Core: Universal Role Filter |
| Salary, experience and eligibility | Core: Exp/Salary_Filtering, Parsing Code |
| Workday-specific screening | Core: Location Filter, Detail Normalize, WD Screen, Listings Parser |
| Other source-specific constraints | Core: GH Prefilter, GH Normalize, Lever Normalize, Himalayas Normalize, SF Normalize, GoA Normalize, SA Normalize and other source parsers |
| Search scope | Core: SerpAPI Queries, company/query generators, Workday Companies, Nutrien Provinces, regional employer chains |
| Employer discovery scope | Employer Discovery: Deloitte Parse, SN Parse, Dedupe, Prep New |
| ATS intake scope | All six ATS workflows: ATS Queue, ATS Pre-Screen and relevant normalizers |
| Salary conversion | Review fixed exchange-rate constants wherever used; they are examples, not live exchange rates. |

Keep the descriptions, structured fields, deterministic filters and all model prompts consistent. The template retains the original path identifiers (including `canada_relocation`, `china_remote`, and `canada_remote`); renaming them alone is not enough to support a new country. The matrix is a starting point for reviewing the workflow, not a guarantee of complete cross-country portability. Search the Code nodes and expressions for additional embedded geographic, currency and role rules.

No cover-letter generation is required for the normal evaluation pipeline; the historical profile includes a guideline about truthful cover letters and the tables retain a field for optional manual use.

## Test with a small sample

Review at least one clearly eligible job, one geographically ineligible job, one role with unknown salary, and one role outside the target career. Check the deterministic gates, the AI evidence and the final recommendation. The normal thresholds are 75 for Apply and 55 for Consider, subject to additional parser requirements including an early-career Apply exception. Do not interpret a score as confirmation of legal eligibility or an instruction to apply automatically.
