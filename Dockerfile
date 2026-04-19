FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist

RUN mkdir -p /app/storage/input /app/storage/output

ENV STORAGE_PATH=/app/storage
ENV PORT=3000
ENV API_KEYS=dev-api-key,test-api-key

EXPOSE 3000

CMD ["node", "dist/index.js"]
