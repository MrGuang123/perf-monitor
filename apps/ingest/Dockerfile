FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/ ./packages/
COPY apps/ingest/ ./apps/ingest/

# Install dependencies and build
RUN corepack enable && \
    pnpm install --frozen-lockfile && \
    pnpm -F @monitoring/entities build && \
    pnpm -F @monitoring/protocol build && \
    pnpm -F @monitoring/utils build && \
    pnpm -F @apps/ingest build

FROM node:20-alpine

WORKDIR /app

# Copy built files and dependencies
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/ingest/dist ./dist
COPY --from=builder /app/apps/ingest/package.json ./package.json

# Create data directory for sourcemaps
RUN mkdir -p /app/data/sourcemaps

EXPOSE 4001

CMD ["node", "dist/main.js"]

