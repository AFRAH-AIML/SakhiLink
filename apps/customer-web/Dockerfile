FROM node:20-alpine AS base
WORKDIR /app

FROM base AS builder
COPY package*.json ./
COPY packages/ ./packages/
COPY apps/customer-web/ ./apps/customer-web/
RUN npm install --workspace=@sakhilink/customer-web
RUN cd apps/customer-web && npm run build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=builder /app/apps/customer-web/.next/standalone ./
COPY --from=builder /app/apps/customer-web/.next/static ./apps/customer-web/.next/static
COPY --from=builder /app/apps/customer-web/public ./apps/customer-web/public

EXPOSE 3000
CMD ["node", "apps/customer-web/server.js"]
