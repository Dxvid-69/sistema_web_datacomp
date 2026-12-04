<<<<<<< HEAD
# Datacomp E-Commerce

Plataforma integral de comercio electrónico para **DATACOMP PERU S.A.C.** compuesta por tienda online y panel administrativo.

## Estructura del Proyecto

- `backend/` — API REST en NestJS + Prisma ORM + PostgreSQL 16 (Docker).
- `frontend/` — Aplicación web en React 19 + TypeScript + Vite + Tailwind CSS v4.

## Despliegue y Ejecución

### 1. Backend y Base de Datos (Docker)
```bash
cd backend
docker compose up -d --build
```
- API disponible en `http://localhost:3000/api/v1`
- Documentación Swagger en `http://localhost:3000/api/docs`

### 2. Frontend
```bash
cd frontend
npm ci
npm run build
```
Para entorno local de desarrollo:
```bash
npm run dev
```
=======
# sistema_web_datacomp
>>>>>>> d7bcadb7f97e04f1457b898520094b85ebf229b1
