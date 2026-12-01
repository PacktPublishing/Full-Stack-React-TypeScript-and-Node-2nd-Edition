# Chapter 10 - Database & Persistence with PostgreSQL + Prisma

Express 5 + TypeScript API backed by PostgreSQL through Prisma 7.

## Setup

```bash
npm install
docker run --name chap10-postgres -e POSTGRES_USER=myuser -e POSTGRES_PASSWORD=mypassword -e POSTGRES_DB=chap10db -p 5432:5432 -d postgres:18
cp .env.example .env
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Tests: `npm test` (unit). Integration: `cp .env.test.example .env.test`, create `chap10db_test`, then `npm run test:integration`.
