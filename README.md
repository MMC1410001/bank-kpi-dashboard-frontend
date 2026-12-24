# acmebank-kpi-frontend

> **Sanitised reference implementation.** This is a public copy of a private client project. Client, product and people names, hosts, keys and all data are replaced with made-up values; no client data, screenshots or source files are included. Git history starts fresh.


React + TypeScript (Vite) frontend for the **ACMEBANK Incentive KPI Dashboard** —
a read-only screen that shows a single logged-in employee their latest incentive
KPIs. Part of the AcmeHR platform (Acmetech Technologies).

Companion repos: [`acmebank-kpi-backend`](../acmebank-kpi-backend) (API),
[`acmebank-kpi-ingestion`](../acmebank-kpi-ingestion) (daily data load).

## Stack
- React 18 + TypeScript, built with Vite
- No state library — local component state; typed API client in `src/api/`

## Prerequisites
- Node.js 18+ and npm

## Setup
```bash
npm install
cp .env.example .env   # then edit as needed
```

## Run (development)
```bash
npm run dev
```
Serves on http://localhost:5173. In dev the Vite proxy (`vite.config.ts`)
forwards `/api` to the backend at `http://127.0.0.1:8000`, so the app uses
same-origin relative URLs and needs no CORS.

## Build (production)
```bash
npm run build     # outputs static files to dist/
```
Serve `dist/` behind a static host / reverse proxy (nginx, CDN) on HTTPS.

## Configuration (build-time)
Only `VITE_`-prefixed vars are exposed to the bundle, and they are **baked in at
build time** — changing them requires a rebuild.

| Var | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Backend origin for cross-origin prod (e.g. `https://api.example.com`). Leave **unset** in dev to use the relative `/api` via the Vite proxy. The app appends `/api`. |
| `VITE_HOME_URL` | Where the dashboard "back" navigation goes (the host app's homepage). |

For the two-domain production topology and CORS, see the deployment notes shared
with the backend repo.

## Integration
In production the host app (AcmeHR) opens this dashboard with the logged-in
employee's `ecode`; the app fetches only that employee's KPI. A standalone/demo
fallback (no `ecode`) exists for local dev and will be removed once real auth is
wired.
