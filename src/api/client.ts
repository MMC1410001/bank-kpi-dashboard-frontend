// EmployeeSummary is not imported: /api/employees went with the demo launcher.
import type { KpiLatest, ModuleSettings } from "../types";

// Leave VITE_API_BASE_URL unset in dev: BASE becomes the relative "/api", which
// the Vite proxy forwards to the backend (same-origin, no CORS).
//
// For a cross-origin prod build set it to the backend origin. Vite compiles it
// into the bundle, so changing the target needs a REBUILD, not a restart — and
// the backend must allow this origin via CORS_ALLOWED_ORIGINS.
const RAW_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

/**
 * Base URL for every API call. Exported because not every request goes through
 * getJson() — PDF.js builds its own. Anything talking to the API must derive its
 * URL from here, or it keeps pointing at the frontend's origin and 404s in the
 * cross-origin topology (invisible in dev, where a proxy makes both work).
 */
export const API_BASE = `${RAW_BASE.replace(/\/+$/, "")}/api`;
const BASE = API_BASE;

export interface ApiError extends Error {
  /** HTTP status; undefined for network/offline failures */
  status?: number;
  /** true when the request never reached the server (no internet, DNS, CORS) */
  offline?: boolean;
}

async function getJson<T>(path: string): Promise<T> {
  // Fast-path: browser already knows it's offline.
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    const err = new Error(
      "You appear to be offline. Check your internet connection and try again."
    ) as ApiError;
    err.offline = true;
    throw err;
  }

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      // Required: without it the browser omits the session cookie on
      // cross-origin requests and every authenticated call 401s.
      credentials: "include",
    });
  } catch {
    // fetch rejects (rather than resolving !ok) on network-level failures —
    // offline, DNS, unreachable, CORS. Avoid the raw "Failed to fetch".
    const err = new Error(
      "Can't reach the server. Please check your internet connection and try again."
    ) as ApiError;
    err.offline = true;
    throw err;
  }

  if (!res.ok) {
    const detail = await res
      .json()
      .then((b) => (b && b.detail) || res.statusText)
      .catch(() => res.statusText);
    const err = new Error(detail) as ApiError;
    err.status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

/** Who the backend believes we are, from the verified session cookie. */
export interface SessionInfo {
  ecode: string;
}

export const api = {
  /**
   * The signed-in employee's own KPI record. Takes no employee code — the
   * backend reads it from the verified session, so the frontend cannot ask for
   * anyone else's data. That is what closed the IDOR in the old /kpi/{ecode}.
   */
  getMyKpi: () => getJson<KpiLatest>("/kpi/me"),

  getSettings: () => getJson<ModuleSettings>("/settings"),
};

/** Auth endpoints sit outside the /api prefix, so they use RAW_BASE. */
const AUTH_BASE = `${RAW_BASE.replace(/\/+$/, "")}/auth`;

export const auth = {
  /** Resolve the current session, or throw a 401 ApiError if not signed in. */
  session: async (): Promise<SessionInfo> => {
    const res = await fetch(`${AUTH_BASE}/session`, { credentials: "include" });
    if (!res.ok) {
      const err = new Error("Not signed in.") as ApiError;
      err.status = res.status;
      throw err;
    }
    return res.json() as Promise<SessionInfo>;
  },
};
