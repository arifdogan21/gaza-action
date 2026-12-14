# Gaza Action Frontend — Production Dockerfile
# Multi-stage: builder -> runner (standalone Next.js)

# ==========================================
# STAGE 1: Builder
# ==========================================
FROM node:20-alpine AS builder

# Install dependencies for native modules
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    libc6-compat

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/frontend/package.json ./apps/frontend/
COPY packages/*/package.json ./packages/*/

# Install dependencies
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build frontend (standalone output)
RUN pnpm --filter @gaza-action/frontend build

# ==========================================
# STAGE 2: Runner (standalone)
# ==========================================
FROM node:20-alpine AS runner

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

WORKDIR /app

# Copy standalone output
COPY --from=builder --chown=nextjs:nodejs /app/apps/frontend/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/apps/frontend/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/frontend/.next/static ./.next/static

# Copy shared packages needed at runtime
COPY --from=builder --chown=nextjs:nodejs /app/packages/i18n ./packages/i18n
COPY --from=builder --chown=nextjs:nodejs /app/packages/ui-components ./packages/ui-components
COPY --from=builder --chown=nextjs:nodejs /app/packages/shared-types ./packages/shared-types

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "server.js"]