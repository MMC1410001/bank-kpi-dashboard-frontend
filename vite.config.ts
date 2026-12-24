import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Dev server proxies the backend so the frontend uses same-origin relative URLs
// (no CORS surprises, and the session cookie is first-party).
//
// /auth and /dev must be proxied too, not just /api: the hand-off issues the
// session cookie on whichever origin serves /auth/launch, so if that is the
// backend's own origin the cookie is never sent with requests from 5173.
const backend = "http://127.0.0.1:8000";

const proxy = {
  "/api": { target: backend, changeOrigin: true },
  "/auth": { target: backend, changeOrigin: true },
  // Dev-only hand-off minter; harmless in prod builds, which never see it.
  "/dev": { target: backend, changeOrigin: true },
};

export default defineConfig(({ mode }) => ({
  // Sub-path the app is mounted under when it lives inside the HRMS site (an
  // IIS application alias), e.g. "/TESTSITE-SS/" on the dev server. Env-driven
  // because the alias differs per environment — dev, UAT and prod each get
  // their own, and hardcoding it would mean editing this file per deployment.
  //
  // Read via loadEnv, NOT process.env: this config runs before Vite loads .env,
  // so process.env.VITE_BASE_PATH is still empty here and the setting would be
  // silently ignored.
  //
  // This rewrites the ASSET urls in index.html. It does NOT affect API calls —
  // those come from VITE_API_BASE_URL (see src/api/client.ts), which must be
  // set to the same alias WITHOUT the trailing slash. Setting one without the
  // other gives a page whose assets load and whose every API call 404s.
  //
  // Both are compiled into the bundle, so changing either needs a REBUILD.
  base: loadEnv(mode, process.cwd(), "VITE_").VITE_BASE_PATH || "/",
  plugins: [react()],
  // `npm run dev`
  server: { port: 5173, proxy },
  // `npm run preview` — serves the built bundle. Needs its OWN proxy block:
  // server.proxy does not apply to preview, so without this every /api, /auth
  // and /dev request hits the static server, 404s, and the hand-off never
  // reaches the backend.
  preview: { port: 4173, proxy },
}));
