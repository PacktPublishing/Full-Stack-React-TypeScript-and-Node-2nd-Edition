# Full-Stack React/TypeScript/Node Project

## Tech Stack
- Node 22 LTS, Express 5.x, TypeScript 6.x (strict mode)
- React 19, Vite 8, Redux Toolkit 2.x
- PostgreSQL 17, Prisma 7
- Vitest for testing
- ESM throughout ("type": "module" in package.json)

## Architecture
- Monorepo: api/ (backend) + frontend/ (React app)
- Versioned API routes: /api/v1/...
- JWT auth with refresh token rotation
- Docker multi-stage builds

## Code Conventions
- IMPORTANT: Always use curly braces for single-line if/for/else
- IMPORTANT: Use early return pattern
- Zod for all request validation
- Prisma error codes mapped to HTTP responses
- No default exports except for React components

## Common Commands
- cd api && npm run dev (start backend)
- cd frontend && npm run dev (start frontend)
- cd api && npx prisma migrate dev (run migrations)
- cd api && npx prisma db seed (seed database)
- npm test (Vitest, in either directory)
- docker compose up --build (full stack)

## Testing
- Unit tests: *.test.ts next to source files
- Integration tests: __tests__/ directory
- Use Vitest with @faker-js/faker for test data
