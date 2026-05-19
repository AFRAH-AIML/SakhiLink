FROM node:20-alpine AS base
WORKDIR /app

FROM base AS builder
COPY package*.json ./
COPY packages/ ./packages/
COPY apps/api-gateway/ ./apps/api-gateway/
RUN npm install --workspace=@sakhilink/api-gateway
RUN cd apps/api-gateway && npx tsc

FROM base AS runner
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api-gateway/dist ./dist
COPY --from=builder /app/packages/database/prisma ./prisma

ENV NODE_ENV=production
EXPOSE 4000
CMD ["node", "dist/index.js"]
