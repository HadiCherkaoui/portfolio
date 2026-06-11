# Builder: Next.js static export -> /app/out
# node:22-alpine — interpreted runtime needed for the build step (justification: pnpm + next build)
FROM node:22-alpine AS builder
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

ARG DISCORD_WEBHOOK_URL
ENV NEXT_PUBLIC_DISCORD_WEBHOOK_URL=${DISCORD_WEBHOOK_URL}

RUN pnpm build

# Runtime: static-web-server's default image is already FROM scratch (~8 MB,
# 2 layers, 0 CVEs) — nothing but the statically linked Rust file server + the
# exported assets. (There is no `-scratch` tag; `:2` already IS the scratch one.)
FROM joseluisq/static-web-server:2
COPY --from=builder /app/out /public

ENV SERVER_PORT=3000
ENV SERVER_ROOT=/public
# Serve it properly without adding anything to the image: gzip/brotli + cache headers.
ENV SERVER_COMPRESSION=true
ENV SERVER_CACHE_CONTROL_HEADERS=true

# Run nonroot — the base image defaults to root. 3000 > 1024 so an unprivileged uid binds fine.
USER 65532:65532
EXPOSE 3000
