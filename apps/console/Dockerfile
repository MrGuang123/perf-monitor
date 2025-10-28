FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/console/ ./apps/console/

# Install dependencies and build
RUN corepack enable && \
    pnpm install --frozen-lockfile && \
    cd apps/console && pnpm build

FROM node:20-alpine

WORKDIR /app

# Copy built files
COPY --from=builder /app/apps/console/.next ./.next
COPY --from=builder /app/apps/console/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/console/package.json ./package.json
COPY --from=builder /app/apps/console/next.config.js ./next.config.js

EXPOSE 3000

CMD ["npm", "start"]

