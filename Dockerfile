# syntax=docker/dockerfile:1

# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 – builder
# Installs all dependencies (including native modules), then builds the app.
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

# Build tools required to compile better-sqlite3 native addon
RUN apk add --no-cache python3 make g++

# Enable pnpm via corepack (matches packageManager field in package.json)
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate

WORKDIR /app

# Copy dependency manifests first to exploit Docker layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Install all deps (dev + prod) and allow native builds
RUN pnpm install --frozen-lockfile

# Copy the rest of the source
COPY . .

# Produce the Nitro server bundle in .output/
RUN pnpm build

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 – runner
# Lean production image: only what is needed to serve the app.
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner

# Build tools are still needed here to rebuild better-sqlite3 for this exact
# Node.js ABI (native addons are not portable across images without rebuild).
RUN apk add --no-cache python3 make g++

RUN corepack enable && corepack prepare pnpm@10.30.3 --activate

WORKDIR /app

# Copy dependency manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Install production dependencies only (skips devDependencies)
# This also rebuilds better-sqlite3 for the runner's Node.js ABI
RUN pnpm install --prod --frozen-lockfile

# Copy the compiled server bundle from the builder stage
COPY --from=builder /app/.output ./.output

# Copy Drizzle migration SQL files (applied at startup)
COPY --from=builder /app/drizzle ./drizzle

# Copy the migration runner script
COPY --from=builder /app/scripts/migrate.mjs ./scripts/migrate.mjs

# Copy the container entrypoint
COPY docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x docker-entrypoint.sh

# The SQLite database lives on a mounted volume so data survives restarts
VOLUME ["/app/data"]

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000
# DATABASE_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
# GOOGLE_REDIRECT_URI, and BETTER_AUTH_URL must be supplied at runtime
# (e.g. via docker run --env-file or a secrets manager).

ENTRYPOINT ["./docker-entrypoint.sh"]
