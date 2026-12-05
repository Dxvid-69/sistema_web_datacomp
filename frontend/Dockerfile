# ===================================================
# Multi-stage Dockerfile for Datacomp Frontend + Nginx
# ===================================================

# Stage 1: Build Vite React SPA
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_ORIGIN=""
ARG VITE_API_PREFIX="/api/v1"
ARG VITE_GOOGLE_CLIENT_ID=""
ARG VITE_STRIPE_PUBLISHABLE_KEY=""
ARG VITE_WHATSAPP_NUMBER=""

ENV VITE_API_ORIGIN=$VITE_API_ORIGIN
ENV VITE_API_PREFIX=$VITE_API_PREFIX
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID
ENV VITE_STRIPE_PUBLISHABLE_KEY=$VITE_STRIPE_PUBLISHABLE_KEY
ENV VITE_WHATSAPP_NUMBER=$VITE_WHATSAPP_NUMBER

RUN npm run build

# Stage 2: Production Nginx Server
FROM nginx:1.27-alpine AS runner

ENV BACKEND_UPSTREAM=backend:3000

COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
