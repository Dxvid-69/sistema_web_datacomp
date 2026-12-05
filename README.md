# Datacomp E-Commerce

Plataforma integral de comercio electrónico para **DATACOMP PERU S.A.C.** (Chincha Alta, Ica – Perú), compuesta por tienda online, panel administrativo, gestión de inventario/Kardex, logística bimodal (*Retiro en Sede* y *Envío Nacional Shalom*), facturación interna (Boleta/Factura SUNAT con PDF), Libro de Reclamaciones INDECOPI y gestión de garantías RMA.

---

## 1. Arquitectura y Stack Tecnológico

| Capa | Tecnologías verificadas |
|---|---|
| **Frontend (Ejecución SPA)** | React `^19.0.1`, React DOM `^19.0.1`, TanStack Query `^5.108.4`, Axios `^1.21.1`, Motion `^12.23.24`, Lucide React `^0.546.0` |
| **Frontend (Build y Pruebas)** | TypeScript `^7.0.2`, Vite `^8.3.0`, `@vitejs/plugin-react` `^6.1.1`, Tailwind CSS `^4.3.3` (`@tailwindcss/vite`), Vitest `^5.1.2` |
| **Backend** | NestJS `^12.0.1` (Node.js 22), TypeScript `^6.0.2`, `class-validator`, `class-transformer`, `@nestjs/swagger` (`/api/docs`), `@nestjs/throttler`, `helmet`, `nestjs-pino` |
| **Base de Datos y ORM** | PostgreSQL `16` (`postgres:16-alpine`), Prisma ORM `6.19.3` (43 modelos en esquema `public`, triggers SQL y bloqueo pesimista `FOR UPDATE`) |
| **Autenticación y Seguridad** | Argon2id (`argon2`), Passport + JWT (`15m` access / `7d` refresh), Google Identity Services (`id_token`), cifrado AES para clave Shalom |
| **Integraciones** | Stripe SDK (`PaymentIntent` / `CheckoutSession` + Webhook idempotente), Gmail SMTP (`nodemailer`), generación de PDFs (`puppeteer-core` + Chromium Alpine), consulta opcional RENIEC/SUNAT |
| **Contenedores y Proxy** | Docker, Docker Compose, Nginx `1.27-alpine` (reverse proxy `/api/` y `/uploads/`, fallback SPA) |

### Enfoque Arquitectónico
- **Monolito Modular con Arquitectura Hexagonal híbrida** en `backend/src/modules/` (`domain/`, `application/`, `infrastructure/`, `presentation/`): puertos y adaptadores explícitos en bordes críticos (`PaymentGatewayPort`, `StockReservationPort`, `PasswordHasherPort`, `TokenIssuerPort`, `GoogleTokenVerifierPort`, `ClockPort`), junto con persistencia directa vía `PrismaService` en módulos CRUD.
- **Patrones de Diseño GoF:** 19 patrones GoF explícitos implementados en código (`Factory Method`, `Abstract Factory`, `Builder`, `Prototype`, `Adapter`, `Facade`, `Decorator`, `Proxy`, `Composite`, `Bridge`, `Strategy`, `State`, `Observer`, `Chain of Responsibility`, `Command`, `Template Method`, `Memento`, `Iterator`, `Visitor`) + ciclo de vida `Singleton` gestionado por el contenedor IoC de NestJS. Ver detalle completo en [DOCUMENTACION_PATRONES_GOF.md](./DOCUMENTACION_PATRONES_GOF.md).

---

## 2. Estructura del Repositorio

```text
ecommerce_datacomp/
├── backend/                  # API REST NestJS + Prisma ORM + migraciones + seed-data
│   ├── prisma/               # schema.prisma, migrations/0001_baseline, seed.ts, seed-data.ts
│   ├── seed-data/            # 20 archivos JSON normalizados (catálogo, agencias Shalom, etc.)
│   ├── src/                  # Módulos de dominio, aplicación, infraestructura y presentación
│   └── Dockerfile            # Imagen multi-stage Node 22 Alpine + Chromium (USER node)
├── database/                 # Dockerfile dedicado PostgreSQL 16 + inicialización SQL
├── frontend/                 # SPA React 19 + TypeScript + Vite + Nginx
│   ├── nginx/                # Configuración Nginx (reverse proxy + cabeceras de seguridad)
│   ├── src/                  # Arquitectura Feature-Sliced Design (app, entities, features, pages, shared, widgets)
│   └── Dockerfile            # Build estático Vite -> nginx:1.27-alpine
├── evidencias/               # Reportes técnicos, capturas e índice maestro (EV-001..EV-015)
├── docker-compose.yml        # Orquestación completa (postgres + backend + frontend)
├── .env.example              # Plantilla de variables globales para Docker Compose
├── CAPITULO_IV_DESARROLLO_SISTEMA_DATACOMP_FINAL.md
├── DOCUMENTACION_PATRONES_GOF.md
└── INFORME_VALIDACION_CAPITULO_IV.md
```

---

## 3. Configuración de Variables de Entorno

Los archivos `.env` reales están excluidos del control de versiones mediante `.gitignore`. Antes de ejecutar el proyecto, crea tus archivos locales a partir de las plantillas:

1. **Raíz (`.env`):** copiar desde `.env.example` (`POSTGRES_*`, `FRONTEND_PORT`, `VITE_API_ORIGIN`, `VITE_API_PREFIX`, `VITE_GOOGLE_CLIENT_ID`, `VITE_STRIPE_PUBLISHABLE_KEY`, `VITE_WHATSAPP_NUMBER`).
2. **Backend (`backend/.env`):** copiar desde `backend/.env.example` (`DATABASE_URL`, `DIRECT_URL`, `FRONTEND_ORIGIN`, `CORS_ORIGIN`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `DATA_ENCRYPTION_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_CLIENT_ID`, `SMTP_*`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`).
3. **Frontend (`frontend/.env`):** copiar desde `frontend/.env.example` si se ejecuta Vite de forma independiente.

---

## 4. Despliegue Contenerizado (Docker Compose)

Desde la raíz del proyecto:

```bash
docker compose up -d --build
```

Servicios expuestos localmente:
- **Tienda Online y Panel Administrativo (Nginx):** `http://localhost` (puerto configurable vía `FRONTEND_PORT`)
- **API REST (vía Nginx o directo):** `http://localhost/api/v1` / `http://localhost:3000/api/v1`
- **Documentación Swagger (cuando `ENABLE_SWAGGER=true`):** `http://localhost:3000/api/docs`
- **Healthchecks:** `GET /healthz` (Frontend Nginx) y `GET /api/v1/health` (Backend NestJS)

### Migraciones y Población de Datos de Prueba
```bash
# Aplicar migraciones Prisma
npx --prefix backend prisma migrate deploy

# Cargar dataset completo normalizado desde backend/seed-data/*.json
npm --prefix backend run seed:data
```
*(También existe `npm --prefix backend run seed` para un sembrado mínimo inicial).*

---

## 5. Desarrollo Local (Sin Contenedores)

### Backend (NestJS)
```bash
cd backend
npm ci
npx prisma generate
npm run start:dev
```

### Frontend (Vite)
```bash
cd frontend
npm ci
npm run dev
```

---

## 6. Pruebas y Calidad de Código

```bash
# Pruebas unitarias Frontend (Vitest: 4 suites / 12 pruebas)
npm --prefix frontend test

# Verificación de tipos Frontend y compilación
npm --prefix frontend run lint
npm --prefix frontend run build

# Linter, formato y compilación Backend
npm --prefix backend run lint
npm --prefix backend run build

# Validación de esquema Prisma
npx --prefix backend prisma validate
```

---

## 7. Documentación Técnica Adicional

- [CAPITULO_IV_DESARROLLO_SISTEMA_DATACOMP_FINAL.md](./CAPITULO_IV_DESARROLLO_SISTEMA_DATACOMP_FINAL.md) — Documentación técnica completa de implementación, accesibilidad, pruebas, despliegue y seguridad.
- [DOCUMENTACION_PATRONES_GOF.md](./DOCUMENTACION_PATRONES_GOF.md) — Análisis arquitectónico de los 20 patrones GoF y su relación con SOLID y Arquitectura Hexagonal.
- [INFORME_VALIDACION_CAPITULO_IV.md](./INFORME_VALIDACION_CAPITULO_IV.md) — Resumen de validación, hallazgos priorizados (`H-001`..`H-012`) y limitaciones del entorno local.
- [evidencias/INDICE_EVIDENCIAS.md](./evidencias/INDICE_EVIDENCIAS.md) — Índice maestro de evidencias técnicas recopiladas (`EV-001`..`EV-015`).
