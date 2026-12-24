# acmebank-kpi-frontend — React SPA built with Vite, served as static files by nginx.
#
# Multi-stage: node builds the bundle, then only the static output ships in a
# small nginx image (no node/npm in the final image).
#
# IMPORTANT — build-time config: VITE_API_BASE_URL is BAKED INTO the bundle here
# at build time (Vite compiles VITE_* vars into the JS). Changing the backend
# target for a new environment therefore requires a REBUILD, not just a restart.
# Pass it as a build arg (see docker-compose.yml).
#   - Local test: leave empty -> app calls the relative "/api" (nginx proxies it).
#   - Prod cross-origin: --build-arg VITE_API_BASE_URL=https://api.example.com

# ---- build stage ----
FROM node:20-slim AS build
WORKDIR /app

ARG VITE_API_BASE_URL=""
ARG VITE_HOME_URL="/"
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_HOME_URL=$VITE_HOME_URL

COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- serve stage ----
FROM nginx:1.27-alpine AS serve
# Static bundle.
COPY --from=build /app/dist /usr/share/nginx/html
# SPA + optional /api proxy config.
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
