# Datacomp E-Commerce

Plataforma integral de comercio electrónico para **DATACOMP PERU S.A.C.** compuesta por tienda online y panel administrativo.

## Estructura del Proyecto

- `backend/` — API REST en NestJS + Prisma ORM + PostgreSQL 16.
- `frontend/` — Aplicación web en React 19 + TypeScript + Vite + Nginx (reverse proxy `/api/` y SPA fallback).

## Despliegue en Producción (Docker Compose + Nginx)

Desde la raíz del proyecto:

```bash
docker compose up -d --build
```

- **Tienda Online y Panel Admin (Nginx):** `http://localhost` (puerto configurable con `FRONTEND_PORT`)
- **API REST (vía Nginx o directo):** `/api/v1` (`http://localhost:3000/api/v1`)
- **Documentación Swagger:** `http://localhost:3000/api/docs`
- **Healthcheck Frontend:** `GET /healthz`

> Asegúrate de configurar `backend/.env` (JWT, DB, `GOOGLE_CLIENT_ID`) y pasar `VITE_GOOGLE_CLIENT_ID` si usas Google Sign-In en el build.

## Desarrollo Local

### Backend y PostgreSQL
```bash
cd backend
docker compose up -d --build
```

### Frontend (Vite dev server)
```bash
cd frontend
npm ci
npm run dev
```
