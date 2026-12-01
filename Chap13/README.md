# Chapter 13 - Deploying Full-Stack Applications

Full-stack monorepo. `api/` is the Chapter 11 Express + Prisma backend plus deployment concerns (config validation, health checks, graceful shutdown, pino logging, Dockerfile). `frontend/` is the Chapter 12 React app plus its Nginx Dockerfile. Orchestrated with Docker Compose and a GitHub Actions CI pipeline.

## Run the full stack

```bash
docker compose up --build
```

- Frontend: http://localhost
- API: http://localhost:3000 (health checks at `/healthz` and `/readyz`)
- Postgres: localhost:5432

Each subfolder also runs standalone with `npm install && npm run dev`. See `api/README.md` and `frontend/README.md`.
