# syntax=docker/dockerfile:1

# ---- Build stage ----------------------------------------------------------
# Installs ALL dependencies (including dev) so we can run prisma generate and
# compile TypeScript to JavaScript.
FROM node:22-alpine AS builder

WORKDIR /app

# Copy only the manifest files first so Docker can cache the dependency layer
# whenever the source (but not the dependencies) changes.
COPY package.json package-lock.json ./

# A clean, reproducible install from the lockfile.
RUN npm ci

# Now copy the rest of the source. The Prisma schema is needed before we can
# generate the client.
COPY . .

# Generate the Prisma client into src/generated/prisma.
RUN npx prisma generate

# Compile TypeScript to dist/.
RUN npm run build

# Prune dev dependencies so node_modules holds only what production needs.
# prisma and dotenv are declared as production dependencies (see package.json)
# because prisma.config.ts and the migration step rely on them at runtime.
RUN npm prune --omit=dev

# ---- Production stage -----------------------------------------------------
# A slim runtime image that contains only the compiled output, the production
# node_modules, and the Prisma assets needed to run migrations.
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Bring over the manifest, compiled output, production dependencies and the
# Prisma assets (schema, migrations, generated client live under dist via the
# build, but the schema/migrations sit under prisma/ and are needed by
# `prisma migrate deploy`).
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json ./package-lock.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/src/generated ./src/generated

# Run as the unprivileged user that ships with the official Node image.
USER node

EXPOSE 3000

# package.json "start" runs node --env-file=.env dist/index.js; in compose we
# override the command so the missing .env file is not required and env vars
# are injected by the orchestrator instead.
CMD ["npm", "run", "start"]
