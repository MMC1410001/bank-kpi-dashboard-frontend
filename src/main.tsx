import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Self-hosted, deliberately NOT Google Fonts: an external font request sends the
// employee's IP and the referring URL (which can carry an auth token) to a third
// party on every page view, and fails without outbound internet. Latin subsets
// only — the other glyphs in the full files are dead weight here.
import "@fontsource/public-sans/latin-400.css";
import "@fontsource/public-sans/latin-500.css";
import "@fontsource/public-sans/latin-600.css";
import "@fontsource/public-sans/latin-700.css";
import "@fontsource/public-sans/latin-800.css";
import "./theme/tokens.css";
import "./components/components.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
