# syntax=docker/dockerfile:1

# ---------- Build: compiles better-sqlite3 if there is no prebuilt binary, then builds the site ----------
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Standalone output ships only the files the server needs (next.config.ts).
ENV NEXT_OUTPUT=standalone NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---------- Runtime ----------
FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    NUTRIGOAL_DATA_DIR=/data \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    HOME=/home/node
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 755 /usr/local/bin/docker-entrypoint.sh && mkdir -p /data && chown node:node /data
EXPOSE 3000
# Starts as root only to hand the mounted volume to the unprivileged "node" user, then drops to it.
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]
