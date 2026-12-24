import { Dashboard } from "./pages/Dashboard";

/**
 * Application root. No employee selection and no `?ecode` parameter: the
 * signed-in employee comes from the session cookie that /auth/launch issues
 * after verifying the HRMS hand-off token.
 *
 * To open a specific employee in dev, use the backend's dev-only minter:
 * /dev/handoff/launch?ecode=C116340
 */
export function App() {
  return <Dashboard />;
}
