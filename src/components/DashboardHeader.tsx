import type { KpiLatest } from "../types";
import { cycleLabel, updatedLabel, initials } from "../format";

interface Props {
  kpi: KpiLatest;
}

/**
 * Header. Mobile (4e) is a 2-column grid whose six direct children flow into
 * three rows:
 *   row 1:  ← + title        |  avatar
 *   row 2:  cycle chip       |  name
 *   row 3:  updated-as-of    |  [code]
 * Desktop (turn-6) overrides the grid to a single flex row via CSS — same
 * pieces, no markup change. "Updated as of" reflects updated_date honestly.
 */
export function DashboardHeader({ kpi }: Props) {
  return (
    <header className="hdr dash__header">
      {/* row 1 left. No on-screen back control: the dashboard is opened from
       * the HRMS portal, so leaving it is the browser's Back button — which
       * the Dashboard still guards with a confirm prompt. */}
      <div className="dash__header-title">
        <span className="hdr__title">My Incentive Dashboard</span>
      </div>

      {/* row 1 right */}
      <div className="hdr__avatar dash__header-avatar">{initials(kpi.employee_name)}</div>

      {/* row 2 left */}
      <span className="hdr__cycle dash__header-cycle">
        <span className="dot" />
        {cycleLabel(kpi.cycle_start_date, kpi.cycle_end_date)}
      </span>

      {/* row 2 right */}
      <span className="hdr__name dash__header-name">{kpi.employee_name}</span>

      {/* row 3 left */}
      <span className="hdr__meta dash__header-updated">
        Updated {updatedLabel(kpi.updated_date)}
      </span>

      {/* row 3 right */}
      <span className="hdr__meta dash__header-code">{kpi.ecode}</span>
    </header>
  );
}
