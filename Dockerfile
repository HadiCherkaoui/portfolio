# syntax=docker/dockerfile:1.7

# Builder: Astro static build -> /app/dist
# node:22-alpine — interpreted runtime needed for the build step only
# (justification: pnpm + astro build). Nothing from this stage ships.
FROM node:22-alpine AS builder
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

# pnpm-workspace.yaml carries the build-script allowlist (esbuild, sharp);
# copy it before install or pnpm 11 refuses with ERR_PNPM_IGNORED_BUILDS.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# Astro inlines PUBLIC_*-prefixed env at build time, so the contact form's
# Discord webhook must be present here (not at runtime) to be wired in.
ARG DISCORD_WEBHOOK_URL
ENV PUBLIC_DISCORD_WEBHOOK_URL=${DISCORD_WEBHOOK_URL}

RUN pnpm build

# Minimal passwd/group so the final image can run nonroot on scratch.
RUN echo "nonroot:x:65532:65532::/home/nonroot:/sbin/nologin" > /tmp/passwd && \
    echo "nonroot:x:65532:" > /tmp/group

# Runtime: scratch-based Rust static-web-server (~8MB, statically linked).
# No Node, no shell, no libc, no source — just the file server + dist/.
# Tag `2` is the minimal scratch build (the -debian/-alpine tags are the
# heavier variants); major pin keeps patch updates reproducible.
FROM joseluisq/static-web-server:2
COPY --from=builder /tmp/passwd /etc/passwd
COPY --from=builder /tmp/group /etc/group
COPY --from=builder /app/dist /public

# Multi-page static site: serve the authored 404.html on misses.
# This is NOT a SPA — do not fall back every path to index.html.
ENV SERVER_ROOT=/public \
    SERVER_PORT=3000 \
    SERVER_ERROR_PAGE_404=/public/404.html \
    SERVER_COMPRESSION=true \
    SERVER_CACHE_CONTROL_HEADERS=true

USER 65532:65532
EXPOSE 3000
