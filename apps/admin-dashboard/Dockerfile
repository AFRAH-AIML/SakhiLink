FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

FROM base AS deps
COPY package*.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/ui/package.json ./packages/ui/
COPY packages/auth/package.json ./packages/auth/
COPY apps/admin-dashboard/package.json ./apps/admin-dashboard/
RUN npm install --workspace=@sakhilink/admin-dashboard --include-workspace-root

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY packages/ ./packages/
COPY apps/admin-dashboard/ ./apps/admin-dashboard/
WORKDIR /app/apps/admin-dashboard
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder /app/apps/admin-dashboard/.next/standalone ./
COPY --from=builder /app/apps/admin-dashboard/.next/static ./apps/admin-dashboard/.next/static
COPY --from=builder /app/apps/admin-dashboard/public ./apps/admin-dashboard/public 2>/dev/null || true

EXPOSE 3001
ENV PORT=3001
CMD ["node", "apps/admin-dashboard/server.js"]
