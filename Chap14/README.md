# Chapter 14 - Monitoring and Observability

Chapter 13 monorepo plus OpenTelemetry on the backend. The `api/` service is instrumented through a single `src/instrumentation.ts` file loaded before the app, producing traces and metrics for Express, HTTP, and Prisma with no changes to route handlers. Docker Compose adds an `otel-stack` service (`grafana/otel-lgtm`) that bundles Grafana, Tempo, Prometheus, Loki, and an OTel Collector.

## Run the full stack

```bash
docker compose up --build
```

- Frontend: http://localhost
- API: http://localhost:3000 (health checks at `/healthz` and `/readyz`)
- Postgres: localhost:5432
- Grafana: http://localhost:3001 (default `admin` / `admin`)

Generate traffic, then open Grafana, go to **Explore**, select the **Tempo** data source, and run a search to see traces.

Each subfolder also runs standalone with `npm install && npm run dev`. See `api/README.md` and `frontend/README.md`.
