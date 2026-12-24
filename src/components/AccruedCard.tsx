import type { KpiLatest } from "../types";
import { accruedRupees } from "../format";
import { EligibilityBadge } from "./EligibilityBadge";

interface Props {
  kpi: KpiLatest;
  label: string; // from module_settings ("Incentive Accrued")
  footnote: string; // from module_settings
  criteriaTemplate: string; // from module_settings; {cases}/{lakhs} filled here
}

/**
 * Incentive Accrued hero card.
 * Business rules (CLAUDE.md):
 *  - The accrued amount is ALWAYS shown, even when eligibility = No.
 *  - The footnote is always shown, regardless of eligibility.
 *  - When eligibility = No, show the criteria line; when Yes, omit it.
 */
export function AccruedCard({ kpi, label, footnote, criteriaTemplate }: Props) {
  const [whole, frac] = accruedRupees(kpi.incentive_accrued).split(".");
  // Fill the client-editable template with the API-provided numbers.
  const criteriaLine = criteriaTemplate
    .replace("{cases}", String(kpi.eligibility_criteria_cases ?? ""))
    .replace("{lakhs}", String(kpi.eligibility_criteria_lakhs ?? ""));
  return (
    <div className="card accrued">
      <div className="accrued__head">
        <span className="accrued__dot" />
        <span className="accrued__label">{label}</span>
      </div>
      <div className="accrued__amount tnum">
        ₹{whole}
        <span className="frac">.{frac}</span>
      </div>
      <div className="accrued__footnote">{footnote}</div>

      <div className="accrued__divider" />

      <div className="accrued__eligrow">
        <span className="accrued__eliglabel">Eligible for Incentive</span>
        <EligibilityBadge eligible={kpi.is_incentive_eligible} />
      </div>

      {!kpi.is_incentive_eligible && (
        <div className="accrued__criteria">{criteriaLine}</div>
      )}
    </div>
  );
}
