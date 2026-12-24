FROM node:24.24.0-bookworm-slim

RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends \
    openssl \
    ca-certificates \
    git \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm fetch

COPY . .

RUN pnpm install --offline --frozen-lockfile

RUN pnpm --dir apps/backend run build

ENV NODE_ENV=production
ENV NODE_OPTIONS="--trace-warnings --trace-uncaught"

EXPOSE 5000

CMD ["node", "apps/backend/dist/main.js"]
