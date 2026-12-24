import { useEffect, useState } from "react";
import "./dashboard.css";
import type { KpiLatest, ModuleSettings } from "../types";
import { api, type ApiError } from "../api/client";
import { fixed2 } from "../format";
import { DashboardHeader } from "../components/DashboardHeader";
import { InfoBanner } from "../components/InfoBanner";
import { PdfLink } from "../components/PdfLink";
import { AccruedCard } from "../components/AccruedCard";
import { KpiCard } from "../components/KpiCard";
import { StructureViewer } from "../components/StructureViewer";

type LoadState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  /** Not signed in / session expired — needs relaunch from the HR portal. */
  | { phase: "unauthenticated" }
  | { phase: "ready"; kpi: KpiLatest };

/**
 * KPI dashboard for the signed-in employee. Takes no props: the identity comes
 * from the session cookie, and /api/kpi/me accepts no employee code, so this
 * component cannot request another employee's data.
 */
export function Dashboard() {
  const [settings, setSettings] = useState<ModuleSettings | null>(null);
  const [state, setState] = useState<LoadState>({ phase: "loading" });
  const [viewerOpen, setViewerOpen] = useState(false);

  // The PDF viewer gets its own history entry so that back (the Android button
  // or a swipe gesture, inside the HRMS app's WebView) dismisses it rather than
  // navigating away from the dashboard.
  //
  // Push on open; on close, go BACK rather than just clearing the flag, so the
  // entry is always removed by the same mechanism that created it. The viewer's
  // popstate listener then closes it — one path for every case, and history
  // cannot drift out of step with the modal.
  const openViewer = () => {
    window.history.pushState({ svOpen: true }, "");
    setViewerOpen(true);
  };
  const closeViewer = () => {
    if (window.history.state?.svOpen) {
      window.history.back(); // popstate -> viewer closes
    } else {
      setViewerOpen(false); // already popped (back pressed); just clear state
    }
  };

  useEffect(() => {
    let cancelled = false;

    // Independent, so fetched in parallel to save a round trip.
    Promise.all([api.getSettings(), api.getMyKpi()])
      .then(([s, kpi]) => {
        if (cancelled) return;
        setSettings(s);
        setState({ phase: "ready", kpi });
      })
      .catch((e: ApiError) => {
        if (cancelled) return;

        // Recoverable, not an error: the employee is still signed in to the HR
        // portal, so reopening from there mints a fresh token. No auto-redirect
        // — bouncing to an external app is disorienting and loops easily if the
        // portal session has also lapsed.
        if (e.status === 401) {
          setState({ phase: "unauthenticated" });
          return;
        }

        setState({
          phase: "error",
          message:
            e.status === 404
              ? "No incentive record found for your employee code yet."
              : e.message || "Failed to load your incentive data.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="dash">
      {state.phase === "ready" && settings ? (
        <>
          <DashboardHeader kpi={state.kpi} />
          <div className="dash__body">
            <div className="dash__row">
              <InfoBanner text={settings.disclaimer_text} />
            </div>
            <div className="dash__row">
              <PdfLink
                label={settings.pdf_link_label}
                isNew={settings.pdf_is_new}
                onOpen={openViewer}
              />
            </div>

            <div className="dash__hero">
              <AccruedCard
                kpi={state.kpi}
                label={settings.accrued_label}
                footnote={settings.accrued_footnote}
                criteriaTemplate={settings.eligibility_criteria_template}
              />
            </div>

            <div className="dash__kpis">
              <KpiCard
                label="Disbursement Count"
                value={String(state.kpi.disbursement_count)}
              />
              <KpiCard
                label="Disbursement Value"
                value={fixed2(state.kpi.disbursement_value_lakhs)}
                unit="L"
              />
              <KpiCard
                label="Insta Count"
                value={String(state.kpi.insta_count)}
              />
              <KpiCard
                label="BL - Non Doctor count"
                value={String(state.kpi.bl_non_doctor_count)}
              />
              <KpiCard
                label="WIRR"
                value={fixed2(state.kpi.wirr_pct)}
                unit="%"
              />
              <KpiCard
                label="Incentive / Lakh"
                value={`₹${state.kpi.incentive_per_lakh}`}
              />
            </div>
          </div>

          {viewerOpen && <StructureViewer onClose={closeViewer} />}
        </>
      ) : state.phase === "unauthenticated" ? (
        <div className="dash__status">
          Your session has ended. Please reopen the Incentive Dashboard from the
          HR portal.
        </div>
      ) : state.phase === "error" ? (
        <div className="dash__status dash__status--error">{state.message}</div>
      ) : (
        <div className="dash__status">Loading…</div>
      )}
    </div>
  );
}
