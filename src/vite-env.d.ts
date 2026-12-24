/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Where the KPI dashboard "goes back" to (see .env.example). */
  readonly VITE_HOME_URL: string;
  /**
   * Backend API origin (e.g. https://api.example.com). Optional: unset in dev
   * (falls back to the relative "/api" served via the Vite proxy). Baked into
   * the bundle at build time — see api/client.ts and .env.example.
   */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
