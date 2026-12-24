// Mirrors backend/app/schemas.py exactly. snake_case matches the API payload.

export interface EmployeeSummary {
  ecode: string;
  employee_name: string;
  is_incentive_eligible: boolean;
}

// Disbursement Achievement is REMOVED per the confirmed ERD (2026-07-16) —
// do not reintroduce disbursement_achievement_pct.
export interface KpiLatest {
  ecode: string;
  employee_name: string;
  cycle_start_date: string; // ISO date
  cycle_end_date: string;
  updated_date: string;
  insta_count: number;
  bl_non_doctor_count: number;
  disbursement_count: number;
  disbursement_value_lakhs: number;
  wirr_pct: number;
  incentive_per_lakh: number;
  incentive_accrued: number; // raw rupees, e.g. 2500.00 — app displays in thousands
  is_incentive_eligible: boolean;
  eligibility_criteria_cases: number | null; // null when eligible
  eligibility_criteria_lakhs: number | null; // null when eligible
}

export interface ModuleSettings {
  disclaimer_text: string;
  accrued_footnote: string;
  accrued_label: string;
  pdf_link_label: string;
  pdf_is_new: boolean;
  /** Not-eligible criteria line; {cases}/{lakhs} filled from the KPI row. */
  eligibility_criteria_template: string;
}
