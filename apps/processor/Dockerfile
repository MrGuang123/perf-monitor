FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/ ./packages/
COPY apps/processor/ ./apps/processor/

# Install dependencies and build
RUN corepack enable && \
    pnpm install --frozen-lockfile && \
    pnpm -F @monitoring/entities build && \
    pnpm -F @monitoring/protocol build && \
    pnpm -F @monitoring/fingerprint build && \
    pnpm -F @monitoring/utils build && \
    pnpm -F @apps/processor build

FROM node:20-alpine

WORKDIR /app

# Copy built files and dependencies
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/processor/dist ./dist
COPY --from=builder /app/apps/processor/package.json ./package.json

CMD ["node", "dist/worker.js"]

