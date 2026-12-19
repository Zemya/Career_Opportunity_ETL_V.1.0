/**
 * CANDIDATE PROFILE — PUBLIC EXAMPLE
 * Replace example education, skills, project and employment evidence before use.
 * Employment policy and career targets below demonstrate the original configuration.
 * Mode: Run Once for All Items
 */

return [{
  json: {

    // ================================================
    // CANDIDATE SUMMARY
    // ================================================

    // Illustrative template only. Replace all example evidence with
    // the actual candidate's verified information before scoring.
    candidate_summary:
      "Illustrative entry-level computer science graduate seeking data and technical roles. " +
      "Example profile for the published workflow; replace with verified candidate evidence.",

    strong_skills: ["Python", "SQL", "Git"],
    technical_foundations: ["Relational databases", "Linux CLI", "REST APIs"],
    unverified_skills: ["Cloud production operations", "Enterprise data engineering"],

    project_experience: [
      {
        project: "Example data analysis project",
        type: "Illustrative personal project",
        description: "Example only: queried and cleaned a sample dataset and summarized results.",
        skills: ["Python", "SQL"]
      }
    ],
    professional_experience_summary:
      "Example profile: no professional technical employment supplied. Replace with verified experience.",
    transferable_experience: [],
    experience_level:
      "Illustrative recent graduate. Assess junior roles and reasonable stretch opportunities.",
    education: "Example: bachelor's degree in computer science; replace with actual verified education.",
    certifications: [],

    // ================================================
    // TARGET JOB TITLES
    // ================================================

    target_job_titles: [
      "Junior Data Engineer",
      "Data Engineering Associate",
      "Data Analyst",
      "Junior Data Analyst",
      "Business Intelligence Analyst",
      "BI Analyst",
      "Reporting Analyst",
      "Analytics Engineer",
      "Junior Data Scientist",
      "Data Operations Analyst",
      "Junior Python Developer",
      "Junior Backend Developer",
      "Junior Software Developer",
      "Associate Software Engineer",
      "Junior Programmer",
      "Junior Business Analyst",
      "Business Analyst",
      "Technical Business Analyst",
      "Business Systems Analyst",
      "IT Business Analyst",
      "Business Process Analyst",
      "Process Analyst",
      "Requirements Analyst",
      "Functional Analyst",
      "Technical Systems Analyst",
      "Application Support Analyst",
      "Technical Support Analyst",
      "Systems Support Analyst",
      "Data Quality Analyst"
    ],

    search_keywords: [
      "Python",
      "SQL",
      "PostgreSQL",
      "SQLite",
      "MySQL",
      "Docker",
      "Linux",
      "Azure",
      "Git",
      "GitHub",
      "REST API",
      "ETL",
      "Data Pipeline",
      "Data Engineering",
      "Data Analyst",
      "Business Intelligence",
      "Business Analyst",
      "Business Systems Analyst",
      "Technical Business Analyst",
      "Business Process Analyst",
      "Requirements Analyst",
      "Data Modeling",
      "Data Validation",
      "Data Quality",
      "Backend Development",
      "Software Developer",
      "Application Support",
      "Systems Analyst",
      "Technical Support",
      "Automation",
      "n8n",
      "Tableau",
      "Power BI"
    ],

    // ================================================
    // EMPLOYMENT PATHS
    // ================================================

    employment_paths: {

      canada_relocation: {
        enabled: true,
        country: "Canada",
        allowed_provinces: [
          "AB",
          "SK",
          "BC"
        ],
        preferred_province: "Alberta",
        preferred_cities: [
          "Calgary",
          "Edmonton"
        ],
        target_salary_currency: "CAD",
        minimum_annual_salary: 70000,
        preferred_annual_salary: 80000,
        citizenship: "Canadian",
        relocation_willingness: true,
        description:
          "Willing to relocate to Alberta, Saskatchewan, " +
          "or British Columbia for suitable in-person or " +
          "hybrid technical employment. Minimum annual salary " +
          "CAD 70,000; CAD 80,000 or more preferred. " +
          "Undisclosed salary is not an automatic disqualifier."
      },

      china_remote: {
        enabled: true,
        current_country: "China",
        citizenship: "Canadian",
        target_salary_currency: "USD",
        minimum_monthly_salary: 3000,
        minimum_annual_salary: 36000,
        requires_explicit_china_eligibility: true,
        requires_canadian_applicant_eligibility: true,
        description:
          "Seeking legitimate international remote employment " +
          "or contracting that explicitly permits work " +
          "performed while physically residing in China " +
          "and accepts a Canadian applicant. Generic remote " +
          "or worldwide labels are insufficient. US-only " +
          "work authorization, citizenship, or residency " +
          "requirements do not establish eligibility. " +
          "Undisclosed salary is not an automatic disqualifier."
      },

      canada_remote: {
        enabled: true,
        country: "Canada",
        citizenship: "Canadian",
        target_salary_currency: "CAD",
        minimum_annual_salary: 70000,
        preferred_annual_salary: 80000,
        relocation_if_required: true,
        description:
          "Accepts Canada-based remote technical employment " +
          "paying at least CAD 70,000 annually, preferably " +
          "CAD 80,000 or more. Willing to relocate to Canada " +
          "when Canadian residence is required. Canada-remote " +
          "does not imply authorization to work from China."
      }

    },

    // ================================================
    // INDUSTRY PRIORITIES
    // ================================================

    industry_preferences: [

      {
        priority: 1,
        industry: "Alberta Energy",
        sectors: [
          "Oil and Gas",
          "Electric Utilities",
          "Energy Infrastructure",
          "Power Generation",
          "Renewable Energy",
          "Pipeline Operations",
          "Energy Technology",
          "Energy Regulation"
        ],
        description:
          "Highest preference for technical positions with " +
          "Alberta energy-sector employers. Industry alignment " +
          "must not inflate technical qualification scores."
      },

      {
        priority: 2,
        industry: "National Parks and Conservation",
        sectors: [
          "National Parks",
          "Provincial Parks",
          "Environmental Conservation",
          "Wildlife Conservation",
          "Environmental Data",
          "Natural Resource Management"
        ],
        description:
          "Strong interest in environmental protection, " +
          "parks, conservation, and relevant technical " +
          "or analytical positions."
      },

      {
        priority: 3,
        industry: "General Technology",
        sectors: [
          "Software",
          "Data Engineering",
          "Analytics",
          "Business Intelligence",
          "Cloud Technology",
          "Technology Operations"
        ],
        description:
          "Open to suitable technical employment across " +
          "other industries offering career development."
      }

    ],

    // ================================================
    // SCORING GUIDELINES
    // ================================================

    scoring_guidelines: [
      "Evaluate technical project achievements separately from professional employment.",
      "Give demonstrated projects meaningful credit for entry-level technical positions.",
      "Do not invent professional software engineering, data engineering, analytics, or data science employment.",
      "Treat coursework and resume-listed technologies without demonstrated projects as foundational evidence.",
      "Do not claim proficiency in unverified technologies.",
      "Canadian citizenship generally supports eligibility for Canadian employment, subject to job-specific restrictions.",
      "Do not downgrade Canadian opportunities solely because relocation from China is required.",
      "Canada-based remote employment is acceptable when relocation to Canada is feasible.",
      "Do not assume Canada-remote positions permit work from China.",
      "Do not assume worldwide remote positions permit work from China.",
      "Require explicit evidence of China work eligibility and Canadian applicant eligibility for international remote employment.",
      "Assess work eligibility, salary, and technical qualifications independently.",
      "Unknown or undisclosed salary is not an automatic rejection or a reason to downgrade Apply to Consider.",
      "Reject verified salary below the applicable employment pathway minimum when no other eligible pathway applies.",
      "Apply and Consider classification must follow the established AI scoring thresholds after eligibility filtering.",
      "Recognize 1-3 year experience requirements as possible stretch opportunities.",
      "Prioritize Alberta energy and conservation without artificially increasing qualification fit.",
      "Canadian in-person or hybrid employment is restricted to Alberta, Saskatchewan, and British Columbia.",
      "Do not infer foreign work authorization from Canadian citizenship.",
      "Do not portray personal projects as paid enterprise technical experience.",
      "Do not describe the candidate as an undergraduate.",
      "Cover letters must use documented education, employment, skills, and projects."
    ],

    // ================================================
    // WORK PREFERENCES
    // ================================================

    work_preferences:
      "Canadian citizen currently residing in China. " +
      "Acceptable employment paths: " +
      "(1) In-person or hybrid technical positions in " +
      "Alberta, Saskatchewan, or British Columbia with " +
      "relocation and a minimum salary of CAD 70,000 annually, " +
      "CAD 80,000 or more preferred; " +
      "(2) International remote employment explicitly " +
      "permitting work from China and accepting a Canadian " +
      "applicant, paying at least USD 3,000 monthly; " +
      "(3) Canada-based remote employment with relocation " +
      "if Canadian residence is required, paying at least " +
      "CAD 70,000 annually, preferably CAD 80,000 or more. " +
      "Undisclosed salary is acceptable pending verification. " +
      "Industry priorities are Alberta energy, parks and " +
      "conservation, and broader technology industries.",

    work_preferences_structured: {
      citizenship: "Canadian",
      current_residence: "China",

      canada_in_person_hybrid: {
        allowed_provinces: ["AB", "SK", "BC"],
        minimum_salary_cad_annual: 70000,
        preferred_salary_cad_annual: 80000,
        relocation_willingness: true
      },

      international_remote: {
        work_location: "China",
        minimum_salary_usd_annual: 36000,
        requires_explicit_china_work_eligibility: true,
        requires_canadian_applicant_eligibility: true
      },

      canada_remote: {
        minimum_salary_cad_annual: 70000,
        preferred_salary_cad_annual: 80000,
        relocation_if_required: true
      }
    },

    // ================================================
    // PROFILE METADATA
    // ================================================

    profile_source: "Public example; replace with verified candidate profile",

    profile_version: "public-template-v1"

  }
}];
