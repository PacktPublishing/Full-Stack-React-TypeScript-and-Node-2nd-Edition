# syntax=docker/dockerfile:1

# ---- Build stage ----------------------------------------------------------
# Compiles the React app with Vite into static assets.
FROM node:22-alpine AS builder

WORKDIR /app

# Copy manifests first to cache the dependency layer.
COPY package.json package-lock.json ./

RUN npm ci

# Copy the rest of the source and build the production bundle.
COPY . .

RUN npm run build

# ---- Production stage -----------------------------------------------------
# Serves the static build with nginx.
FROM nginx:alpine AS production

# Replace the default nginx site config with one that handles SPA routing.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the compiled assets into nginx's web root.
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
