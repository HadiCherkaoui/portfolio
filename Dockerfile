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

# Runtime: scratch-based Rust static-web-server (~5MB compressed, runs as nonroot).
# No Node, no shell, no libc — just a statically linked file server.
FROM joseluisq/static-web-server:2
COPY --from=builder /app/out /public

ENV SERVER_PORT=3000
ENV SERVER_ROOT=/public

EXPOSE 3000
