# Datacomp E-Commerce

Plataforma integral de comercio electrónico para **DATACOMP PERU S.A.C.** compuesta por tienda online pública, pasarela de pagos, gestión logística bimodal (Retiro en Sede Chincha Alta / Envío Nacional Shalom), emisión de comprobantes internos y panel administrativo.

---

## 1. Arquitectura y Estructura del Repositorio

El proyecto está organizado como un monorepo con tres componentes contenerizados:

```text
ecommerce_datacomp/
├── backend/            # API REST NestJS + Prisma ORM + migraciones + seed-data
├── database/           # Dockerfile dedicado para PostgreSQL 16 + inicialización SQL
├── frontend/           # SPA React 19 + TypeScript + Vite + Tailwind CSS + Nginx
├── docker-compose.yml  # Orquestación unificada de los 3 contenedores
├── .env.example        # Plantilla de variables para Docker Compose y build
└── README.md           # Documentación técnica única del proyecto
```

### Arquitectura del Backend
- **Estilo:** Monolito modular con **Arquitectura Hexagonal (Ports & Adapters)** en los bordes críticos (`auth`, `payments`, `inventory`, `time`) y capas `domain/`, `application/`, `infrastructure/` y `presentation/` en sus 18 módulos.
- **Patrones de diseño GoF aplicados (19 explícitos + Singleton IoC de NestJS):**
  - **Creacionales:** `Singleton` (ciclo de vida IoC de NestJS para `PrismaService`, `DomainEventBus` y `CatalogCacheProxy`), `Factory Method` (`ReceiptIssuerFactory`), `Abstract Factory` (`PaymentProviderFactory` / `PaymentProviderRegistry`), `Builder` (`ProductQueryBuilder`), `Prototype` (`ProductPrototype`).
  - **Estructurales:** `Adapter` (Stripe, Google OAuth, Argon2, JWT, reservas Prisma `FOR UPDATE`, reloj), `Facade` (`CheckoutService`), `Decorator` (`OrderPricingService`: base → promoción → cupón → envío → IGV 18 %), `Proxy` (`CatalogCacheProxy` con TTL 120 s y coalescing), `Composite` (`SellableItem` en dominio), `Bridge` (`ComprobanteDocument` + `DocumentRenderer` en frontend: HTML A4, Texto Plano, XML UBL 2.1).
  - **De comportamiento:** `Strategy` (`DeliveryStrategyResolver`: Retiro vs. Shalom), `State` (`OrderStateMachine` y `ShippingStateMachine`), `Observer` (`DomainEventBus` en memoria con listeners de auditoría, notificaciones, facturación, alertas y caché), `Chain of Responsibility` (`CheckoutValidationChain`), `Command` (`AuditedCommandBus` + `VoidReceiptCommand`), `Template Method` (`AbstractWebhookProcessor` / `StripeWebhookProcessor`), `Memento` (`StoreSettingsMemento` en memoria), `Iterator` (`InventoryMovementIterator` por cursor), `Visitor` (`TaxDeclarationVisitor` e `InventoryValuationVisitor`).

---

## 2. Stack Tecnológico

| Capa | Tecnologías principales |
|---|---|
| **Frontend (ejecución SPA)** | React 19, TypeScript, TanStack Query, Axios, Motion, Lucide React |
| **Frontend (build / servidor)** | Vite 8, Tailwind CSS 4, Nginx `1.27-alpine` (proxy inverso `/api/` y `/uploads/`, SPA fallback), Vitest |
| **Backend** | NestJS 12, Node.js 22 (`node:22-alpine`), TypeScript, Swagger (`/api/docs`), Helmet, Throttler, Pino |
| **Base de datos y ORM** | PostgreSQL 16 (`postgres:16-alpine`), Prisma ORM `6.19.3` (43 tablas + triggers SQL + índices) |
| **Seguridad y pagos** | Argon2id, JWT (`access` + `refresh`), Google Identity Services, Stripe SDK (Checkout + Webhook idempotente) |
| **Correo y PDF** | Nodemailer (SMTP) + `puppeteer-core` con Chromium Alpine (comprobantes y cotizaciones PDF) |

---

## 3. Módulos Funcionales

- **Autenticación y usuarios:** registro/login nativo con Argon2id, Google Sign-In, recuperación de contraseña en 3 pasos (solo cuentas nativas) y RBAC (`ADMIN`).
- **Catálogo e inventario:** CRUD de productos, categorías, subcategorías, marcas, especificaciones, carga de imágenes (`/uploads`), stock con bloqueo pesimista `SELECT ... FOR UPDATE`, reservas temporales con TTL, Kardex exportable a CSV y alertas de reposición.
- **Carrito, checkout y pagos:** validación encadenada, cálculo componible con promociones/cupones/IGV 18 %, consulta DNI/RUC, cotización PDF B2B y pasarela Stripe con idempotencia en `pago_eventos`.
- **Logística y comprobantes:** Retiro en sede **Datacomp Chincha Alta** y envío nacional **Shalom** (44 agencias, clave de retiro cifrada con AES), emisión y anulación de Boleta/Factura interna con correlativos atómicos y envío de PDF por correo.
- **Compras, postventa y auditoría:** proveedores, órdenes de compra, reseñas moderadas, Libro de Reclamaciones Virtual (INDECOPI), Garantías RMA por número de serie y auditoría transversal automática (`PrismaService.$extends` + `AuditContextInterceptor`).

---

## 4. Variables de Entorno

Antes de ejecutar el proyecto, copia las plantillas y completa tus valores locales (nunca subas archivos `.env` al repositorio):

- Raíz: `.env.example` → `.env` (`POSTGRES_*`, `BACKEND_PORT`, `FRONTEND_PORT`, `VITE_*`).
- Backend: `backend/.env.example` → `backend/.env` (`DATABASE_URL`, `DIRECT_URL`, `FRONTEND_ORIGIN`, `CORS_ORIGIN`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `DATA_ENCRYPTION_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_CLIENT_ID`, `SMTP_*`).
- Frontend: `frontend/.env.example` → `frontend/.env` (`VITE_API_ORIGIN`, `VITE_API_PREFIX`, `VITE_GOOGLE_CLIENT_ID`, `VITE_STRIPE_PUBLISHABLE_KEY`, `VITE_WHATSAPP_NUMBER`).

---

## 5. Despliegue con Docker Compose

Desde la raíz del proyecto:

```bash
docker compose up -d --build
```

Servicios levantados:
- **Tienda Online y Panel Admin (Nginx):** `http://localhost` (puerto configurable con `FRONTEND_PORT`)
- **API REST:** `http://localhost/api/v1` (directo: `http://localhost:3000/api/v1`)
- **Documentación Swagger:** `http://localhost:3000/api/docs` (cuando `ENABLE_SWAGGER=true`)
- **Healthchecks:** `GET http://localhost/healthz` (frontend) y `GET http://localhost:3000/api/v1/health` (backend)
- **Volúmenes persistentes:** `postgres_data` (base de datos) y `backend_uploads` (imágenes de productos)

---

## 6. Base de Datos, Migraciones y Datos de Prueba

El esquema de 43 tablas está versionado en `backend/prisma/schema.prisma` y `backend/prisma/migrations/0001_baseline/migration.sql`.

```bash
# Aplicar migraciones
npx --prefix backend prisma migrate deploy

# Seed base mínimo (configuración, rol ADMIN, series y sedes)
npm --prefix backend run seed

# Poblar catálogo completo y datos de prueba desde backend/seed-data/*.json
npm --prefix backend run seed:data
```

### Credenciales iniciales del administrador (solo desarrollo)
Definidas en `backend/prisma/seed.ts` y `backend/prisma/seed-data.ts` (sobrescribibles mediante `INITIAL_ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD` en `backend/.env`):
- **Acceso:** `/admin-login`
- **Correo:** `admin@datacomp.pe`
- **Contraseña:** `AdminSecure2026!` *(cambiar obligatoriamente antes de producción)*

---

## 7. Desarrollo Local y Pruebas

### Backend (NestJS)
```bash
cd backend
npm ci
npx prisma generate
npm run start:dev
```

### Frontend (React + Vite)
```bash
cd frontend
npm ci
npm run dev
```

### Verificación de calidad y pruebas
```bash
# Pruebas unitarias Frontend (Vitest)
npm --prefix frontend test

# Validación de tipos y build Frontend
npm --prefix frontend run lint
npm --prefix frontend run build

# Build y lint Backend
npm --prefix backend run build
npm --prefix backend run lint
```
