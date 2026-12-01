# Chapter 11 - Authentication & Authorization

Chapter 10 API plus JWT auth (jose), Argon2 hashing, role-based access control, refresh token rotation, Helmet, and rate limiting. Cumulative: includes everything from Chapter 10.

## Setup

```bash
npm install
docker run --name chap11-postgres -e POSTGRES_USER=myuser -e POSTGRES_PASSWORD=mypassword -e POSTGRES_DB=chap11db -p 5432:5432 -d postgres:18
cp .env.example .env   # set JWT_ACCESS_SECRET and JWT_REFRESH_SECRET
npx prisma migrate dev --name init-auth
npm run db:seed
npm run dev
```

Seed creates an admin (`jon@example.com`) and a user (`dave@example.com`), password `password123`.
