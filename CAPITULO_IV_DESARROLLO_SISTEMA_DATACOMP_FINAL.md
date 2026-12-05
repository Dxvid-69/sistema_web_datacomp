# Capítulo IV — Desarrollo, Validación, Despliegue y Seguridad del Proyecto DataComp

**Proyecto:** Diseño e implementación de una plataforma web SaaS con criterios de accesibilidad para la gestión comercial en DataComp – Chincha, 2026  
**Documentos base contrastados:** `LRPD II - Arquitectura de Software.pdf`, `guia_agente_analisis_capitulo_IV_datacomp.md` y `DOCUMENTACION_PATRONES_GOF.md`  
**Fecha de revisión y validación técnica:** 2026-12-05  
**Entorno verificado:** Entorno local contenerizado con Docker Compose (`datacomp-postgres`, `datacomp-backend`, `datacomp-frontend`)

---

## Trazabilidad de la Versión Analizada y Reconocimiento del Repositorio

### Trazabilidad de la versión del sistema

| Atributo | Valor verificado |
|---|---|
| **Rama analizada** | `main` |
| **Commit base** | `785e048eeb3cf58acb16684003566788f5e50c1d` (fecha del commit: `2026-12-04 23:05:30 -0500`) |
| **Fecha de revisión y pruebas** | `2026-12-05` |
| **Estado de archivos versionados** | Limpio (`0` archivos rastreados modificados ni eliminados respecto al commit base en `git status --short`) |
| **Archivos locales no rastreados presentes durante la inspección** | Documentos de análisis del Capítulo IV, directorio `evidencias/` (evidencias generadas en la auditoría del `2026-12-05`) y artefactos operativos locales de respaldo/infraestructura excluidos del repositorio y no expuestos en este informe |
| **Diferenciación commit base vs. cambios locales** | Todo el código fuente de aplicación (`backend/`, `frontend/`, `database/`), `docker-compose.yml`, `DOCUMENTACION_PATRONES_GOF.md` y las migraciones de Prisma corresponden íntegramente al commit base `785e048eeb3cf58acb16684003566788f5e50c1d`. Los únicos elementos locales adicionales corresponden a la documentación generada y al paquete de evidencias en `evidencias/`. |

### Estructura del repositorio

El repositorio está organizado como un monorepo con tres componentes principales:

```text
ecommerce_datacomp/
├── backend/                 # API REST NestJS + Prisma ORM + migraciones + seed-data
├── database/                # Dockerfile dedicado para PostgreSQL 16 + scripts de inicialización
├── frontend/                # SPA React 19 + TypeScript + Vite + Tailwind CSS + Nginx
├── evidencias/              # Evidencias técnicas, reportes JSON/TXT, capturas e índice maestro
├── docker-compose.yml       # Orquestación unificada de los 3 contenedores
├── .env / .env.example      # Variables para build y orquestación (valores secretos excluidos)
└── README.md                # Documentación base del proyecto
```

- **Pipelines CI/CD (`.github/workflows`):** **No implementado** (`Test-Path .github/workflows` → `False`).
- **Entornos disponibles verificados:** Local de desarrollo y local contenerizado con Docker Compose (`http://localhost` y `http://localhost:3000`). No existe acceso ni verificación de entornos de staging o producción en la nube durante esta evaluación.

### Inventario de tecnologías comprobadas

| Área | Tecnología y versión comprobada | Evidencia técnica | Estado |
|---|---|---|---|
| Frontend (ejecución SPA) | React `^19.0.1`, React DOM `^19.0.1`, TanStack Query `^5.108.4`, Axios `^1.21.1`, Motion `^12.23.24`, Lucide React `^0.546.0`, `canvas-confetti` `^1.9.4` | `frontend/package.json`, `frontend/src/` | Implementado y verificado |
| Frontend (compilación / pruebas) | TypeScript `^7.0.2`, Vite `^8.3.0`, `@vitejs/plugin-react` `^6.1.1`, `@tailwindcss/vite` `^4.3.3`, Tailwind CSS `^4.3.3`, Vitest `^5.1.2` | `frontend/package.json`, `frontend/Dockerfile` | Implementado y verificado |
| Backend | NestJS `^12.0.1` (`@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`), TypeScript `^6.0.2`, Node.js `v22.19.0` (host) / `node:22-alpine` (Docker), RxJS `^7.8.1` | `backend/package.json`, `backend/Dockerfile` | Implementado y verificado |
| API | REST (`/api/v1`), `class-validator` `^0.15.1`, `class-transformer` `^0.5.1`, `@nestjs/swagger` `^12.1.3` (`/api/docs`), `@nestjs/throttler` `^6.8.0`, `helmet` `^8.3.0` | `backend/src/main.ts`, `backend/src/app.module.ts` | Implementado y verificado |
| Base de datos | PostgreSQL `16.16` (`postgres:16-alpine`), driver `pg` `^8.23.1` | `database/Dockerfile`, consulta `SELECT version()` | Implementado y verificado |
| ORM | Prisma `6.19.3` (`prisma`, `@prisma/client`) | `backend/package.json`, `backend/prisma/schema.prisma` | Implementado y verificado |
| Autenticación | Passport `^0.7.0`, `passport-jwt` `^4.0.1`, `@nestjs/jwt` `^12.0.5`, `argon2` `^0.45.2` (Argon2id), Google Identity Services (verificación de `id_token`) | `backend/src/modules/auth/` | Implementado y verificado |
| Pagos | Stripe SDK `^23.2.0` (Checkout Session / PaymentIntent + Webhook) | `backend/src/modules/payments/` | Implementado (modo prueba/sandbox) |
| Correo y PDFs | `nodemailer` `^10.6.3` (Gmail SMTP) y `puppeteer-core` `^26.0.0` + Chromium Alpine (comprobantes y cotizaciones PDF) | `backend/src/modules/notifications/`, `backend/src/modules/operations/` | Implementado y verificado |
| Almacenamiento | Sistema de archivos local (`/app/uploads`, volumen `backend_uploads`, servido vía `/uploads` y proxy Nginx) | `backend/src/main.ts`, `docker-compose.yml` | Implementado y verificado |
| Pruebas | Vitest `^5.1.2` (frontend: 4 suites, 12 tests unitarios), `@nestjs/testing` `^12.0.1` y `supertest` `^7.0.0` (backend sin suites E2E ejecutadas) | `frontend/src/**/*.test.ts`, `backend/package.json`, `EV-013` | Parcialmente implementado |
| Calidad | `tsc --noEmit` (frontend), `oxlint` `^1.58.0` y `prettier` `^3.4.2` (backend) | `frontend/package.json`, `backend/package.json` | Implementado y verificado |
| Contenedores | Docker `29.6.1`, Docker Compose `v5.3.0`, Nginx `1.27-alpine` | `docker-compose.yml`, `database/Dockerfile`, `backend/Dockerfile`, `frontend/Dockerfile`, `EV-010` | Implementado y verificado |
| CI/CD | Ningún workflow automatizado en el repositorio | Ausencia de `.github/workflows` | No implementado |
| Cloud / Hosting | Configuración Prisma preparada para Supabase (`DATABASE_URL` + `DIRECT_URL` en plantilla), sin despliegue productivo activo verificado en nube | `backend/.env`, `backend/prisma/schema.prisma` | Preparación parcial / Sin despliegue cloud activo |

---

## 4.4.2. Diseño de Interfaces Accesibles

### Descripción y procedimiento de evaluación

Se evaluó la accesibilidad web del frontend tomando como referencia **criterios seleccionados de WCAG 2.1 niveles A y AA**, combinando dos métodos complementarios sobre el entorno desplegado localmente en Docker (`http://localhost`):

1. **Inspección estática del código fuente (`frontend/index.html` y `frontend/src/**/*.tsx`):** revisión de idioma del documento, landmarks semánticos, atributos `alt`, etiquetas `<label htmlFor>`, atributos ARIA (`aria-label`, `aria-live`, `role`) y estilos de foco.
2. **Auditoría automatizada y visual en navegador real:** ejecución con Google Chrome headless vía `puppeteer-core` sobre 6 vistas (Home escritorio `1366×768`, Catálogo `1366×768`, Login cliente, Admin Login, Home móvil `390×844` y comprobación de ruta directa de Libro de Reclamaciones), verificando DOM renderizado, desplazamiento secuencial con `Tab`, ausencia de desbordamiento horizontal y cálculo matemático de contraste WCAG para los pares de colores principales.

> **Alcance y no declaración de conformidad total:** No se evaluaron todos los criterios de éxito aplicables de WCAG 2.1 A/AA ni se ejecutaron pruebas con lector de pantalla físico (NVDA/JAWS) ni operación completa de todos los widgets interactivos exclusivamente con teclado. Por tanto, **no se declara conformidad total con WCAG 2.1**, sino una evaluación parcial basada en 10 criterios representativos con hallazgos documentados (`H-003`, `H-004`, `H-010`).

### Resultados de contraste de color verificados

| Par de colores evaluado | Ratio medido | Requisito WCAG 2.1 AA (texto normal ≥4.5 / grande ≥3.0) | Resultado |
|---|---:|---|---|
| Texto principal `#0F172A` sobre fondo `#F8FAFC` | **17.06 : 1** | ≥ 4.5 : 1 | Aprobado (AAA) |
| Texto secundario `#475569` sobre blanco `#FFFFFF` | **7.58 : 1** | ≥ 4.5 : 1 | Aprobado (AAA) |
| Texto atenuado `#64748B` sobre blanco `#FFFFFF` | **4.76 : 1** | ≥ 4.5 : 1 | Aprobado (AA) |
| Blanco `#FFFFFF` sobre botón primario oscuro `#09090B` | **19.90 : 1** | ≥ 4.5 : 1 | Aprobado (AAA) |
| Blanco `#FFFFFF` sobre botón rojo marca `#FF3B1E` | **3.56 : 1** | ≥ 4.5 : 1 (normal) / ≥ 3.0 : 1 (grande) | Parcial (solo texto grande; insuficiente en `12px–14px`) |
| Blanco `#FFFFFF` sobre badge verde `#059669` | **3.77 : 1** | ≥ 4.5 : 1 (normal) / ≥ 3.0 : 1 (grande) | Parcial |
| Texto claro `#94A3B8` sobre blanco `#FFFFFF` | **2.56 : 1** | ≥ 4.5 : 1 | Fallido |

### Matriz de evaluación de accesibilidad (criterios seleccionados WCAG 2.1 niveles A y AA)

| Criterio (WCAG 2.1) | Nivel | Pantalla / Componente | Método | Resultado | Observación | Evidencia | Estado |
|---|---|---|---|---|---|---|---|
| Idioma de página (3.1.1) | A | Todas las vistas (`index.html`) | Inspección DOM Chrome | **Aprobado** | `<html lang="es">` presente en el 100 % de las vistas | EV-006 | Implementado y verificado |
| Estructura semántica y landmarks (1.3.1) | A | Home, Catálogo, Login | Inspección DOM Chrome | **Parcial** | Presentes `<header>`, `<nav>`, `<main>` y `<footer>` en tienda; sin embargo Home carece de `<h1>` (`h1Count: 0`) y Login/Admin Login carecen de `<main>` | EV-001, EV-006 | Parcialmente implementado |
| Textos alternativos (1.1.1) | A | Home (42 imgs), Catálogo (23 imgs), Login | Inspección DOM Chrome | **Aprobado** | `0` imágenes sin atributo `alt` en todas las vistas auditadas | EV-001, EV-002, EV-006 | Implementado y verificado |
| Etiquetas de formularios (1.3.1 / 3.3.2) | A | Home, Catálogo, Login, Admin Login | Inspección DOM + código | **Parcial** | En Catálogo 37/42 inputs (checkboxes) tienen `<label>` envolvente; en Home (buscador y newsletter) 0/3 tienen `<label>`/`aria-label`; en todo `src` solo existe 1 uso de `htmlFor=` | EV-002, EV-004, EV-006 | Parcialmente implementado |
| Nombre accesible en botones (4.1.2) | A | Home, Catálogo, Login | Inspección DOM Chrome | **Parcial** | 35 `aria-label` implementados en código, pero se detectó 1 botón icon-only sin nombre accesible en Home/Catálogo y 2 en Login | EV-004, EV-006 | Parcialmente implementado |
| Navegación por teclado y foco visible (2.1.1 / 2.4.7) | A / AA | Home, Header, Catálogo | Prueba `Tab` + inspección CSS | **Parcial** | La navegación básica con `Tab` alcanza los controles (`activeTag: INPUT`), pero no se verificó la operación completa mediante teclado de todos los modales, drawers y filtros interactivos. Asimismo, aunque la ausencia de clases `focus-visible:` (`0` ocurrencias) no implica por sí sola ausencia total de foco (el navegador provee estilos por defecto salvo supresión explícita), evidencia falta de un indicador personalizado consistente y ausencia de enlace "Saltar al contenido" (`sr-only: 0`) | EV-001, EV-006 | Parcialmente implementado |
| Contraste de color (1.4.3) | AA | Paleta global UI | Cálculo de luminancia WCAG | **Parcial** | Textos principales y botones oscuros superan AAA (`17.06:1` y `19.90:1`); texto blanco sobre `#FF3B1E` (`3.56:1`) y metadatos `#94A3B8` (`2.56:1`) no alcanzan 4.5:1 en tamaño normal | EV-006 | Parcialmente implementado |
| Diseño adaptable / sin desbordamiento (1.4.10) | AA | Home móvil (`390×844`) y escritorio (`1366×768`) | Chrome headless viewport | **Aprobado** | `overflowX: false` en todas las vistas probadas | EV-005, EV-006 | Implementado y verificado |
| Mensajes dinámicos y alertas (4.1.3) | AA | Toasts, errores de validación | Inspección código + DOM | **Fallido** | `0` regiones `aria-live`, `role="alert"` o `role="status"` en el DOM | EV-006 | No implementado |
| Lector de pantalla (NVDA / JAWS) | N/A (prueba asistiva) | Flujos principales | Prueba manual | **Bloqueado** | No ejecutado: sin lector de pantalla operativo en el entorno automatizado de evaluación | — | Bloqueado por falta de acceso |

**Resumen del apartado 4.4.2 (10 criterios):** **3 aprobados**, **5 parciales**, **1 fallido** y **1 bloqueado**.

---

## 4.5. Implementación y Desarrollo del Sistema

### 4.5.1. Tecnologías y Herramientas de Desarrollo

Las dependencias verificadas en los manifiestos se distinguen entre **ejecución en producción** y **compilación, desarrollo y pruebas**:

- **Backend (ejecución en producción):** `@nestjs/common`, `@nestjs/core`, `@nestjs/config`, `@nestjs/platform-express`, `@nestjs/jwt`, `@nestjs/passport`, `@nestjs/schedule`, `@nestjs/swagger`, `@nestjs/throttler`, `@prisma/client@6.19.3`, `pg`, `argon2`, `passport-jwt`, `class-validator`, `class-transformer`, `helmet`, `nestjs-pino`, `pino`, `nodemailer`, `puppeteer-core`, `stripe`, `rxjs`.
- **Backend (compilación, desarrollo y pruebas):** `@nestjs/cli`, `@nestjs/testing`, `prisma@6.19.3`, `typescript@^6.0.2`, `tsx`, `oxlint`, `prettier`, `supertest`.
- **Frontend (ejecución en navegador sobre bundle estático Nginx):** `react@^19.0.1`, `react-dom@^19.0.1`, `@tanstack/react-query@^5.108.4`, `axios@^1.21.1`, `lucide-react@^0.546.0`, `motion@^12.23.24`, `canvas-confetti@^1.9.4`.
- **Frontend (compilación, empaquetado, desarrollo y pruebas):** `vite@^8.3.0`, `@vitejs/plugin-react@^6.1.1`, `@tailwindcss/vite@^4.3.3`, `tailwindcss@^4.3.3`, `autoprefixer@^10.4.21`, `esbuild@^0.28.2`, `typescript@^7.0.2`, `vitest@^5.1.2`, `puppeteer-core@^25.16.0`, `tsx@^4.21.0`. *(Nota: en `frontend/package.json`, herramientas de compilación como `vite`, `@tailwindcss/vite` y `@vitejs/plugin-react`, además de paquetes heredados de plantilla como `express`, `dotenv` y `@google/genai`, figuran bajo `dependencies`, pero no se ejecutan en el contenedor Nginx de producción).*

### 4.5.2. Implementación de la Arquitectura Hexagonal

La inspección del código demuestra una **implementación hexagonal parcial / híbrida** sobre NestJS + Prisma:

- **Estructura por capas presente:** los 18 módulos en `backend/src/modules/` separan `domain/`, `application/`, `infrastructure/` y `presentation/` (DTOs y controladores HTTP).
- **Puertos y adaptadores explícitos verificados:**
  - `auth`: puertos `PasswordHasherPort`, `TokenIssuerPort`, `GoogleTokenVerifierPort` con adaptadores `Argon2PasswordHasherAdapter`, `JwtTokenIssuerAdapter`, `GoogleTokenVerifierAdapter`.
  - `payments`: puerto `PaymentGatewayPort` con adaptador `StripePaymentAdapter`.
  - `inventory`: puerto `StockReservationPort` con adaptador `PrismaStockReservationAdapter`.
  - `shared` / `infrastructure`: puertos `ClockPort` (`backend/src/infrastructure/time/system-clock.adapter.ts`) y `UnitOfWorkPort`.
- **Acoplamiento real observado (evaluación honesta):** módulos CRUD y de consulta (`catalog`, `orders`, `customers`, `reviews`, `operations`, `audit`, `purchases`) inyectan directamente `PrismaService` en sus servicios de aplicación sin repositorios intermedios por interfaz (`H-012`). Por tanto, el aislamiento hexagonal estricto existe en los bordes críticos (autenticación, pagos, reservas de inventario y reloj), mientras que la persistencia general utiliza Prisma directamente.

```mermaid
flowchart LR
  subgraph Entrada["Adaptadores de Entrada (HTTP / Presentation)"]
    C1[CheckoutController]
    C2[StripeWebhookController]
    C3[ProductsController / AdminControllers]
  end
  subgraph Aplicacion["Capa de Aplicación (Casos de Uso / Servicios)"]
    S1["CheckoutService (Facade)"]
    S2["StripeWebhookProcessor (Template Method)"]
    S3["PaymentsService / BillingService"]
    S4["CatalogService / InventoryService"]
  end
  subgraph Dominio["Núcleo de Dominio"]
    D1["CheckoutValidationChain / OrderPricingService / DeliveryStrategyResolver"]
    D2["OrderStateMachine / ShippingStateMachine"]
    D3["PaymentProviderRegistry / ReceiptIssuerFactory"]
    D4["ProductQueryBuilder"]
  end
  subgraph Puertos["Puertos de Salida"]
    P1[PaymentGatewayPort]
    P2[StockReservationPort]
    P3[PasswordHasherPort / TokenIssuerPort]
  end
  subgraph Infra["Adaptadores de Salida / Infraestructura"]
    I1[StripePaymentAdapter]
    I2[PrismaStockReservationAdapter]
    I3[PrismaService + PostgreSQL 16]
    I4[CatalogCacheProxy]
    I5[MailService / ReceiptPdfService]
  end
  C1 --> S1 --> D1
  S1 --> P1 --> I1
  S1 --> P2 --> I2 --> I3
  S1 --> I3
  S1 -.->|DomainEventBus| S3
  C2 --> S2 --> D3
  S2 --> S3 --> D2
  S3 --> D3
  S3 --> I3
  S3 -.->|DomainEventBus| I5
  C3 --> S4 --> D4
  S4 --> I4
  S4 --> I3
```

**Trazabilidad de dos flujos verificados:**
1. **Creación de pedido (Checkout):** `CheckoutController` (`POST /api/v1/checkout`) → `CheckoutService` (Facade) → `CheckoutValidationChain` (valida carrito, parámetros de entrega, reglas de facturación y stock) → `OrderPricingService` (Decorator: precio base, promociones por ítem, cupón, envío e IGV 18 %) → `DeliveryStrategyResolver` (Retiro en sede Chincha Alta o Envío Shalom) → transacción Prisma (`pedidos`, `pedido_detalles`, `reservas_inventario` vía `PrismaStockReservationAdapter` con `SELECT ... FOR UPDATE`) → `PaymentGatewayPort` (`StripePaymentAdapter`) → publica `order.created` en `DomainEventBus` y retorna `clientSecret` / datos de pago.
2. **Confirmación de pago y emisión de comprobante:** `StripeWebhookController` (`POST /api/v1/webhooks/stripe`) → `StripeWebhookProcessor` (Template Method en `AbstractWebhookProcessor`: valida firma vía `PaymentProviderRegistry`, verifica idempotencia en `pago_eventos`) → `PaymentsService.reconcilePayment()` actualiza `pagos` y `pedidos` (`OrderStateMachine`) → publica `order.paid` en `DomainEventBus` (Observer) → `BillingOrderListener` llama a `BillingService.issueReceipt()` (`ReceiptIssuerFactory`: `BOLETA`/`FACTURA`) → publica `receipt.issued` → `DomainAuditListener` registra auditoría, `DomainNotificationListener` crea notificaciones y `MailService` + `ReceiptPdfService` (Puppeteer) envían el comprobante PDF por Gmail SMTP.

### 4.5.3. Desarrollo de los Módulos Funcionales

| Módulo | Previsto en informe | Encontrado en código | Endpoints clave | Frontend | Tablas principales | Estado real |
|---|---|---|---|---|---|---|
| Autenticación y usuarios | Registro, login, Google, recuperación, roles | Completo: nativo Argon2id, JWT access/refresh, Google GIS, recuperación por código en 3 pasos (solo nativos), roles | `/auth/register`, `/auth/login`, `/auth/google`, `/auth/forgot-password`, `/auth/admin/login`, `/admin/users` | `auth-page.tsx`, `admin-login-page.tsx`, `AdminUsuariosSection.tsx` | `usuarios`, `roles`, `usuario_roles`, `clientes`, `cliente_identidades` | Implementado y verificado |
| Catálogo | Productos, categorías, marcas, imágenes, filtros | Completo: CRUD + carga de imagen (`/uploads`), especificaciones técnicas, caché en memoria con coalescing | `/products`, `/categories`, `/brands`, `/admin/products`, `/admin/products/upload-image` | `catalog-page.tsx`, `product-detail-page.tsx`, `AdminProductsSection.tsx` | `productos`, `categorias`, `subcategorias`, `marcas`, `especificaciones`, `producto_especificaciones`, `producto_imagenes` | Implementado y verificado |
| Carrito y checkout | CRUD carrito, validaciones, totales, DNI/RUC | Completo: CRUD ítems, validación de stock, cálculo con Decorator, consulta DNI/RUC y cotización PDF B2B | `/carts`, `/carts/:id/items`, `/checkout`, `/orders/quote-pdf`, `/customers/lookup/:type/:number` | `cart-drawer.tsx`, `cart-page.tsx`, `checkout-page.tsx` | `carritos`, `carrito_detalles` | Implementado y verificado |
| Pedidos y ventas | Creación, estados, historial, cancelación | Completo: máquina de estados, historial cliente aislado por JWT, gestión admin, reportes CSV | `/orders/me`, `/orders/:id`, `/admin/orders` | `account-page.tsx`, `order-confirmation-page.tsx`, `AdminOrdersSection.tsx` | `pedidos`, `pedido_detalles`, `pedido_eventos`, `pedido_facturacion`, `pedido_consignatarios` | Implementado y verificado |
| Pagos | Intención Stripe, webhook, reembolsos | Implementado en modo prueba: PaymentIntent/Checkout Session, webhook con idempotencia en `pago_eventos`, tabla `reembolsos` | `/payments`, `/webhooks/stripe`, `/admin/payments` | `checkout-page.tsx`, `AdminPagosSection.tsx` | `pagos`, `pago_eventos`, `reembolsos` | Parcialmente verificado *(sandbox; webhook sin clave live)* |
| Inventario y Kardex | Stock disponible/reservado, Kardex, alertas | Completo: `FOR UPDATE`, reservas con TTL (15 min), ajustes manuales, exportación Kardex CSV, alertas de reposición por correo | `/admin/inventory`, `/admin/inventory/movements`, `/admin/inventory/export-kardex-csv`, `/operations/stock-alerts` | `AdminInventariosSection.tsx`, `AdminMovimientosInventarioSection.tsx` | `inventarios`, `movimientos_inventario`, `reservas_inventario`, `alertas_stock` | Implementado y verificado |
| Compras y proveedores | Proveedores, órdenes de compra, recepción | Completo: CRUD proveedores, órdenes de compra y recepción con incremento de stock/Kardex | `/admin/suppliers`, `/admin/purchases` | `AdminProveedoresSection.tsx`, `AdminComprasSection.tsx` | `proveedores`, `compras`, `compra_detalles` | Implementado y verificado |
| Logística | Retiro en tienda y envío Shalom | Completo: sede única **Datacomp Chincha Alta** (Ica/Chincha/Chincha Alta), 44 agencias Shalom, cifrado AES de clave Shalom | `/admin/shipping`, `/admin/destinations/pickup-locations`, `/admin/destinations/shalom-agencies` | `AdminEnviosSection.tsx`, `AdminSedesRetiroSection.tsx` | `envios`, `sedes_retiro`, `shalom_agencias` | Implementado y verificado |
| Comprobantes internos | Emisión, correlativos, anulación, PDF | Completo: Boleta/Factura interna, correlativos atómicos, anulación vía `VoidReceiptCommand`, plantilla PDF idéntica enviada por correo, exportación CSV contable | `/admin/receipts`, `/admin/receipts/:id/void`, `/admin/billing/export-sales-csv` | `AdminComprobantesSection.tsx`, `AdminComprobanteSeriesSection.tsx` | `comprobantes`, `comprobante_series` | Implementado y verificado |
| Reseñas y cupones | Registro, moderación, cupones | Completo: moderación (`PENDIENTE`/`PUBLICADA`/`RECHAZADA`), cupones con vigencia/mínimo/usos | `/reviews`, `/admin/reviews`, `/admin/coupons`, `/admin/promotions` | `AdminReviewsSection.tsx`, `AdminCuponesSection.tsx` | `producto_resenas`, `cupones`, `producto_promociones` | Implementado y verificado |
| Ayuda social | Equipos reacondicionados | `0` referencias en backend, frontend y BD (`H-002`) | Ninguno | Ninguno | Ninguna | **No implementado** |
| Notificaciones y auditoría | Eventos, trazabilidad global | Completo: captura automática de `INSERT`/`UPDATE`/`DELETE` en todas las tablas vía `PrismaService.$extends` + `AuditContextInterceptor` con actor identificado | `/admin/audits`, `/notifications` | `AdminAuditSection.tsx`, `AdminNotificationsSection.tsx` | `auditorias`, `notificaciones` | Implementado y verificado |
| Postventa legal y soporte *(adicional)* | Libro de Reclamaciones INDECOPI, Garantías RMA, WhatsApp | Completo: formulario público de reclamos, páginas legales, gestión RMA por S/N y burbuja WhatsApp configurable | `/operations/claims`, `/admin/claims`, `/operations/rma`, `/admin/rma` | `legal-pages.tsx`, `AdminReclamosGarantiasSection.tsx`, `whatsapp-bubble.tsx` | `reclamos`, `garantias_rma` | Implementado y verificado |

### 4.5.4. Integración de Servicios Externos

- **Google Identity Services:** el frontend obtiene el `id_token` usando `VITE_GOOGLE_CLIENT_ID`; el backend valida el token mediante `GoogleTokenVerifierAdapter` contra el endpoint `tokeninfo` de Google, vincula la identidad en `cliente_identidades` y emite JWT propio. Los usuarios autenticados con Google no pueden usar recuperación de contraseña nativa.
- **Stripe (modo prueba):** `StripePaymentAdapter` crea sesiones/intenciones con `STRIPE_SECRET_KEY` (`sk_test_...`). El webhook (`POST /api/v1/webhooks/stripe`) usa `rawBody` y valida firma con `STRIPE_WEBHOOK_SECRET`, registrando cada evento en `pago_eventos` para garantizar idempotencia. En el entorno actual `STRIPE_WEBHOOK_SECRET` mantiene un valor placeholder (`whsec_000...`), por lo que la validación de firma real requiere configurar el secreto del CLI/Dashboard de Stripe.
- **Gmail SMTP y generación PDF:** `MailService` (`nodemailer`) envía correos transaccionales (recuperación de contraseña, alerta de stock y comprobante de pago con PDF adjunto generado por `ReceiptPdfService` usando `puppeteer-core` + Chromium Alpine).
- **RENIEC / SUNAT Lookup (opcional):** `GET /api/v1/customers/lookup/:type/:number` valida formato/dígito verificador de DNI y RUC, y consulta API externa cuando `RENIEC_API_TOKEN` está configurado.
- **Almacenamiento de archivos:** local en `/app/uploads` (volumen Docker `backend_uploads`), servido por Express Static y proxeado por Nginx en `/uploads/`.

### 4.5.5. Implementación de la Base de Datos

- **Esquema real:** 43 tablas en esquema `public` de PostgreSQL 16.16, alineadas al 100 % con `backend/prisma/schema.prisma` y `backend/prisma/migrations/0001_baseline/migration.sql` (verificado mediante `prisma migrate diff --exit-code` → `-- This is an empty migration.` tanto contra BD temporal creada desde `migration.sql` como contra `datacomp_db`).
- **Integridad y concurrencia:**
  - Triggers SQL activos: inicialización automática de inventario (`trg_inicializar_inventario`), validación de confirmación de pedido (`trg_confirmar_pedido`), validación de reseñas (`trg_validar_resena`) y timestamps `updated_at`.
  - Bloqueo pesimista `SELECT ... FOR UPDATE` en `inventarios` durante reservas y ajustes de stock para prevenir sobreventa concurrente.
  - 7 índices adicionales de rendimiento (`idx_productos_estado_created`, `idx_pedidos_created`, `idx_auditorias_created`, `idx_movimientos_created`, `idx_resenas_prod_estado`, `idx_reclamos_created`, `idx_garantias_created`).
- **Seeders disponibles:** `backend/prisma/seed.ts` (datos base mínimos) y `backend/prisma/seed-data.ts` (`npm run seed:data`), que carga los 20 archivos JSON normalizados de `backend/seed-data/` (450 productos, 30 especificaciones, 44 agencias Shalom, 1 sede Chincha Alta, 18 proveedores, 18 compras, 24 promociones, 18 cupones, 5 reseñas, 3 reclamos y 3 garantías RMA).
- **Multi-tenancy:** **No implementado** (`0` columnas `tenant_id` o `store_id`; configuración única en `configuracion_tienda` con `id = 1` — `H-001`).

---

### 4.5.6. Identificación y Análisis de Patrones de Diseño GoF

> **Nota metodológica:** Este apartado contrasta directamente los **23 patrones del catálogo clásico Gang of Four (GoF)** —clasificados en **5 creacionales, 7 estructurales y 11 de comportamiento**— frente al código fuente real del repositorio y `DOCUMENTACION_PATRONES_GOF.md`. En cumplimiento estricto de las restricciones académicas, **no se incluyen bloques ni fragmentos de código fuente**.

#### Inventario unificado frente al catálogo clásico GoF (23 patrones)

- **Catálogo clásico GoF:** **23 patrones** (5 creacionales, 7 estructurales, 11 de comportamiento).
- **Patrones GoF explícitos implementados en código (19):** 4 creacionales (`Factory Method`, `Abstract Factory`, `Builder`, `Prototype`), 6 estructurales (`Adapter`, `Facade`, `Decorator`, `Proxy`, `Composite`, `Bridge`) y 9 de comportamiento (`Strategy`, `State`, `Observer`, `Chain of Responsibility`, `Command`, `Template Method`, `Memento`, `Iterator`, `Visitor`).
- **Mecanismo equivalente gestionado por el framework (1):** `Singleton` — no existe una implementación GoF manual con constructor privado y método estático `getInstance()`; se utiliza el ciclo de vida *singleton* predeterminado del contenedor IoC de NestJS.
- **Patrones GoF no implementados (3):** 1 estructural (`Flyweight`) y 2 de comportamiento (`Interpreter`, `Mediator`), excluidos del total implementado.

| # | Categoría GoF | Patrón | Clasificación técnica real | Módulo / Capa | Componentes principales | Archivo real verificado | Nivel |
|---|---|---|---|---|---|---|---|
| 1 | Creacional | **Singleton** | Ciclo de vida IoC del framework (NestJS) | `infrastructure/database`, `shared/events`, `catalog` | `PrismaService`, `DomainEventBus`, `CatalogCacheProxy` | `backend/src/infrastructure/database/prisma.service.ts` | Gestionado por framework |
| 2 | Creacional | **Factory Method** | GoF explícito | `billing` (Domain) | `ReceiptIssuer`, `BoletaReceiptIssuer`, `FacturaReceiptIssuer`, `ReceiptIssuerFactory` | `backend/src/modules/billing/domain/factories/receipt-issuer.factory.ts` | Completo |
| 3 | Creacional | **Abstract Factory** | GoF explícito | `payments` (Domain) | `PaymentProviderFactory`, `StripePaymentProviderFactory`, `PaymentProviderRegistry`, `PaymentChargeClient`, `PaymentWebhookVerifier`, `PaymentRefundClient` | `backend/src/modules/payments/domain/factories/payment-provider.factory.ts` | Completo (solo familia Stripe concreta) |
| 4 | Creacional | **Builder** | GoF explícito | `catalog` (Domain) | `ProductQueryBuilder`, `CatalogService` | `backend/src/modules/catalog/domain/builders/product-query.builder.ts` | Completo |
| 5 | Creacional | **Prototype** | GoF explícito | `catalog` (Domain) | `ProductPrototype` | `backend/src/modules/catalog/domain/prototypes/product.prototype.ts` | Completo |
| 6 | Estructural | **Adapter** | GoF explícito | `payments`, `inventory`, `auth`, `infrastructure/time` | `StripePaymentAdapter`, `PrismaStockReservationAdapter`, `GoogleTokenVerifierAdapter`, `Argon2PasswordHasherAdapter`, `JwtTokenIssuerAdapter`, `SystemClockAdapter` | `backend/src/modules/payments/infrastructure/stripe/stripe-payment.adapter.ts`, `backend/src/modules/auth/infrastructure/google-token-verifier.adapter.ts`, `backend/src/infrastructure/time/system-clock.adapter.ts` | Completo |
| 7 | Estructural | **Facade** | GoF explícito | `orders` (Application) | `CheckoutService` | `backend/src/modules/orders/application/services/checkout.service.ts` | Completo |
| 8 | Estructural | **Decorator** | GoF explícito | `carts` (Domain) | `PriceCalculator`, `BaseCatalogPriceCalculator`, `PriceCalculatorDecorator`, `ItemPromotionDiscountDecorator`, `CouponDiscountDecorator`, `ShippingCostDecorator`, `IgvPeru18TaxDecorator`, `OrderPricingService` | `backend/src/modules/carts/domain/services/pricing.service.ts` | Completo |
| 9 | Estructural | **Proxy** | GoF explícito | `catalog` (Infrastructure) | `CatalogCacheProxy`, `CatalogService` | `backend/src/modules/catalog/infrastructure/catalog-cache.proxy.ts` | Completo |
| 10 | Estructural | **Composite** | GoF explícito | `catalog` (Domain) | `SellableItem`, `SingleProductItem`, `ProductBundleComposite` | `backend/src/modules/catalog/domain/composites/sellable-item.composite.ts` | Parcial (definido en dominio; sin integración en `CatalogService` ni UI) |
| 11 | Estructural | **Bridge** | GoF explícito | `frontend` (`shared/lib`) | `BusinessDocument`, `ComprobanteDocument`, `DocumentRenderer`, `HtmlA4ComprobanteRenderer`, `PlainTextComprobanteRenderer`, `SunatXmlComprobanteRenderer` | `frontend/src/shared/lib/comprobante-template.ts` | Completo |
| 12 | Comportamiento | **Strategy** | GoF explícito | `orders` (Domain) | `DeliveryStrategy`, `PickupDeliveryStrategy`, `ShalomDeliveryStrategy`, `DeliveryStrategyResolver` | `backend/src/modules/orders/domain/strategies/delivery.strategy.ts` | Completo |
| 13 | Comportamiento | **State** | GoF explícito | `orders` y `shipping` (Domain) | `OrderStateMachine` (4 estados), `ShippingStateMachine` (6 estados) | `backend/src/modules/orders/domain/states/order-state-machine.ts` y `backend/src/modules/shipping/domain/states/shipping-state-machine.ts` | Completo |
| 14 | Comportamiento | **Observer** | GoF explícito (en memoria) | `shared/events`, `audit`, `notifications`, `billing`, `operations`, `catalog` | `DomainEventBus`, `DomainAuditListener`, `DomainNotificationListener`, `BillingOrderListener`, `OperationsService`, `CatalogService` | `backend/src/shared/application/events/domain-event-bus.service.ts` | Completo (proceso único en memoria) |
| 15 | Comportamiento | **Chain of Responsibility** | GoF explícito | `orders` (Domain) | `CheckoutValidationChain`, `CartActiveValidationHandler`, `DeliveryParamsValidationHandler`, `BillingRulesValidationHandler`, `StockAvailabilityValidationHandler` | `backend/src/modules/orders/domain/validators/checkout-validation.chain.ts` | Completo |
| 16 | Comportamiento | **Command** | GoF explícito | `audit` y `billing` (Application) | `AuditableCommand`, `AuditedCommandBus`, `VoidReceiptCommand` | `backend/src/modules/audit/application/commands/audited-command-bus.ts` y `backend/src/modules/billing/application/commands/void-receipt.command.ts` | Completo (aplicado a anulación de comprobantes) |
| 17 | Comportamiento | **Template Method** | GoF explícito | `payments` (Application) | `AbstractWebhookProcessor`, `StripeWebhookProcessor` | `backend/src/modules/payments/application/webhooks/abstract-webhook.processor.ts` | Completo |
| 18 | Comportamiento | **Memento** | GoF explícito (en memoria) | `settings` (Domain) | `StoreSettingsMemento`, `ConfigHistoryCaretaker`, `SettingsService` | `backend/src/modules/settings/domain/memento/store-settings.memento.ts` | Parcial (solo memoria; no persistente en BD) |
| 19 | Comportamiento | **Iterator** | GoF explícito | `inventory` (Domain) | `InventoryMovementIterator` | `backend/src/modules/inventory/domain/iterators/inventory-movement.iterator.ts` | Completo |
| 20 | Comportamiento | **Visitor** | GoF explícito | `shared` (Domain) | `AnalyticsVisitable`, `OrderAnalyticsElement`, `InventoryAnalyticsElement`, `BusinessAnalyticsVisitor`, `TaxDeclarationVisitor`, `InventoryValuationVisitor` | `backend/src/shared/domain/visitors/business-analytics.visitor.ts` | Completo |

---

#### Análisis detallado de patrones creacionales

##### 1. Singleton *(ciclo de vida gestionado por el contenedor IoC de NestJS)*
- **Definición y propósito:** Garantizar una única instancia compartida de un componente dentro del proceso de ejecución y ofrecer un punto de acceso consistente a ella.
- **Problema que resuelve:** Evitar múltiples pools de conexión a PostgreSQL, instancias aisladas del bus de eventos o cachés desconectados entre módulos.
- **Módulo donde se aplica:** `infrastructure/database`, `shared/events` y `catalog/infrastructure`.
- **Componentes participantes:** `PrismaService`, `DomainEventBus`, `CatalogCacheProxy` y el contenedor IoC de NestJS (`@Global()`, `@Injectable()`).
- **Forma de aplicación en DataComp:** No utiliza constructor privado ni método estático `getInstance()` del patrón GoF clásico; delega la unicidad al alcance *singleton* predeterminado del contenedor IoC de NestJS.
- **Funcionamiento dentro del proceso:** Al arrancar NestJS, el contenedor instancia una sola vez `PrismaService`, `DomainEventBus` y `CatalogCacheProxy` e inyecta la misma referencia en todos los módulos consumidores.
- **Beneficios:** Control centralizado de conexiones, ahorro de memoria, coherencia en eventos/caché y facilidad de reemplazo por mocks en pruebas.
- **Limitaciones:** La unicidad se limita a un único proceso Node.js; en escalado horizontal con múltiples réplicas, la caché y el bus en memoria no se comparten entre instancias.
- **Relación con SOLID y arquitectura:** Evita variables globales estáticas mediante Inyección de Dependencias (**DIP**).
- **Archivos de respaldo:** `backend/src/infrastructure/database/prisma.service.ts`, `backend/src/shared/application/events/domain-event-bus.service.ts`, `backend/src/modules/catalog/infrastructure/catalog-cache.proxy.ts`.

##### 2. Factory Method
- **Definición y propósito:** Definir una interfaz de creación delegando en una fábrica la instanciación del emisor concreto según el tipo de documento requerido.
- **Problema que resuelve:** En Perú, la Boleta admite DNI/CE/Pasaporte mientras la Factura exige RUC de 11 dígitos y dirección fiscal; mezclar estas reglas dentro de `BillingService` genera condicionales acoplados.
- **Módulo donde se aplica:** `billing` (`domain/factories`).
- **Componentes participantes:** `ReceiptIssuer`, `BoletaReceiptIssuer`, `FacturaReceiptIssuer`, `ReceiptIssuerFactory` y `BillingService`.
- **Forma de aplicación en DataComp:** `BillingService.issueReceipt()` solicita a `ReceiptIssuerFactory.create(receiptType)` el emisor adecuado para validar el documento del cliente.
- **Funcionamiento dentro del proceso:** Al emitir un comprobante, la fábrica entrega `BoletaReceiptIssuer` o `FacturaReceiptIssuer`, ejecuta sus validaciones tributarias y continúa con la asignación de serie y correlativo atómico.
- **Beneficios:** Aísla reglas fiscales por tipo de comprobante y facilita añadir futuros documentos (como Nota de Crédito).
- **Limitaciones:** Incrementa el número de clases pequeñas para cada variante documental.
- **Relación con SOLID y arquitectura:** Cumple **SRP** y **OCP**.
- **Archivos de respaldo:** `backend/src/modules/billing/domain/factories/receipt-issuer.factory.ts`, `backend/src/modules/billing/application/services/billing.service.ts`.

##### 3. Abstract Factory
- **Definición y propósito:** Proveer una interfaz para crear familias de objetos relacionados o dependientes entre sí sin acoplar el código cliente a sus implementaciones concretas.
- **Problema que resuelve:** Integrar una pasarela exige coordinar tres piezas del mismo proveedor: creación de cobros, verificación criptográfica de webhooks y ejecución de cancelaciones/reembolsos.
- **Módulo donde se aplica:** `payments` (`domain/factories`).
- **Componentes participantes:** `PaymentProviderFactory<TEvent>`, familia de productos (`PaymentChargeClient`, `PaymentWebhookVerifier<TEvent>`, `PaymentRefundClient`), `StripePaymentProviderFactory` y `PaymentProviderRegistry`.
- **Forma de aplicación en DataComp:** `PaymentProviderRegistry` resuelve la fábrica concreta por `providerCode` (`'stripe'`) y expone una familia coherente de tres colaboradores compatibles entre sí.
- **Funcionamiento dentro del proceso:** Durante la reconciliación de webhooks, `StripeWebhookProcessor` obtiene el verificador de firma desde la fábrica registrada en `PaymentProviderRegistry`, garantizando coherencia con el cliente de cobro y reembolso de la misma pasarela.
- **Beneficios:** Asegura compatibilidad entre colaboradores de una pasarela y prepara la arquitectura para sumar proveedores futuros (Culqi, Niubiz, MercadoPago) sin modificar casos de uso.
- **Limitaciones:** Actualmente solo existe una fábrica concreta operativa (`StripePaymentProviderFactory`), por lo que la extensibilidad multi-pasarela está preparada a nivel estructural pero no ejercitada en producción con un segundo proveedor.
- **Relación con SOLID y arquitectura:** Refuerza **DIP**, **OCP** y el aislamiento hexagonal de pagos.
- **Archivos de respaldo:** `backend/src/modules/payments/domain/factories/payment-provider.factory.ts`, `backend/src/modules/payments/application/webhooks/abstract-webhook.processor.ts`.

##### 4. Builder
- **Definición y propósito:** Separar la construcción de una consulta compleja de su ejecución mediante pasos encadenables y declarativos.
- **Problema que resuelve:** El catálogo público combina filtros opcionales (texto, categoría, subcategoría, marca, destacados, rango `minPrice`/`maxPrice` y ordenamientos); construir `where`/`orderBy` con `if` dispersos en `CatalogService` degrada la legibilidad.
- **Módulo donde se aplica:** `catalog` (`domain/builders`).
- **Componentes participantes:** `ProductQueryBuilder` y `CatalogService`.
- **Forma de aplicación en DataComp:** `CatalogService.listProducts()` encadena métodos del builder (`onlyActive`, `withSearch`, `withCategory`, `withBrand`, `withPriceRange`, `withSort`) antes de invocar `build()`.
- **Funcionamiento dentro del proceso:** Ante `GET /api/v1/products`, el builder ensambla el objeto de criterios que luego ejecuta Prisma sobre PostgreSQL.
- **Beneficios:** Composición fluida, legible y centralizada de filtros dinámicos.
- **Limitaciones:** La salida construida responde a la estructura de consultas de Prisma.
- **Relación con SOLID y arquitectura:** Cumple **SRP**, separando la construcción de criterios de la orquestación del catálogo.
- **Archivos de respaldo:** `backend/src/modules/catalog/domain/builders/product-query.builder.ts`, `backend/src/modules/catalog/application/services/catalog.service.ts`.

##### 5. Prototype
- **Definición y propósito:** Crear nuevas instancias clonando en profundidad un objeto prototipo existente en lugar de construirlo desde cero.
- **Problema que resuelve:** Publicar variantes de hardware (por ejemplo, distinta RAM o almacenamiento) compartiendo marca, categoría y ficha técnica base es lento y propenso a errores manuales.
- **Módulo donde se aplica:** `catalog` (`domain/prototypes`).
- **Componentes participantes:** `ProductPrototype`.
- **Forma de aplicación en DataComp:** `ProductPrototype.clone(overrides)` clona la ficha base y sus especificaciones aplicando únicamente las diferencias (`sku`, `salePrice`, `specOverrides`).
- **Funcionamiento dentro del proceso:** Genera una copia independiente sin mutar el producto origen y reinicia su estado a `'BORRADOR'` para evitar publicaciones accidentales.
- **Beneficios:** Acelera el alta de variantes y preserva inmutable la plantilla origen.
- **Limitaciones:** Requiere asignar un nuevo `sku` único y completar existencias/imágenes antes de activar el producto.
- **Relación con SOLID y arquitectura:** Encapsula la clonación profunda bajo **SRP**.
- **Archivos de respaldo:** `backend/src/modules/catalog/domain/prototypes/product.prototype.ts`.

---

#### Análisis detallado de patrones estructurales

##### 6. Adapter
- **Definición y propósito:** Traducir la interfaz de una librería o servicio externo a un contrato propio esperado por el dominio.
- **Problema que resuelve:** Evitar que el núcleo de negocio dependa directamente del SDK de Stripe, de la verificación de tokens de Google OAuth, de Argon2, de JWT o de SQL `FOR UPDATE`.
- **Módulo donde se aplica:** `payments`, `inventory`, `auth` e `infrastructure/time`.
- **Componentes participantes:** Puertos `PaymentGatewayPort`, `StockReservationPort`, `GoogleTokenVerifierPort`, `PasswordHasherPort`, `TokenIssuerPort`, `ClockPort` y adaptadores `StripePaymentAdapter`, `PrismaStockReservationAdapter`, `GoogleTokenVerifierAdapter`, `Argon2PasswordHasherAdapter`, `JwtTokenIssuerAdapter`, `SystemClockAdapter`.
- **Forma de aplicación en DataComp:** Cada adaptador implementa el puerto de dominio y traduce llamadas y excepciones hacia la tecnología externa correspondiente.
- **Funcionamiento dentro del proceso:** Los servicios de aplicación invocan exclusivamente los puertos y NestJS inyecta los adaptadores concretos en tiempo de ejecución.
- **Beneficios:** Desacopla librerías externas, facilita reemplazos y simplifica el testing de casos de uso.
- **Limitaciones:** Añade capas de traducción y, como se registró en `4.5.2`, no cubre los repositorios CRUD generales.
- **Relación con SOLID y arquitectura:** Materializa **Ports & Adapters (Arquitectura Hexagonal)** y **DIP**.
- **Archivos de respaldo:** `backend/src/modules/payments/infrastructure/stripe/stripe-payment.adapter.ts`, `backend/src/modules/inventory/infrastructure/prisma-stock-reservation.adapter.ts`, `backend/src/modules/auth/infrastructure/google-token-verifier.adapter.ts`, `backend/src/modules/auth/infrastructure/argon2-password-hasher.adapter.ts`, `backend/src/modules/auth/infrastructure/jwt-token-issuer.adapter.ts`, `backend/src/infrastructure/time/system-clock.adapter.ts`.

##### 7. Facade
- **Definición y propósito:** Ofrecer una interfaz unificada y simple frente a un conjunto complejo de subsistemas coordinados.
- **Problema que resuelve:** El checkout coordina validación en cadena, estrategia logística, cálculo de precios, reserva `FOR UPDATE`, transacción Prisma, pasarela Stripe y publicación de eventos.
- **Módulo donde se aplica:** `orders` (`application/services`).
- **Componentes participantes:** `CheckoutService` coordinando `CheckoutValidationChain`, `DeliveryStrategyResolver`, `OrderPricingService`, `PrismaStockReservationAdapter`, `PaymentGatewayPort`, `PrismaService` y `DomainEventBus`.
- **Forma de aplicación en DataComp:** `CheckoutController` delega todo el proceso en `CheckoutService.createCheckout()`.
- **Funcionamiento dentro del proceso:** Valida precondiciones, calcula importes, ejecuta la transacción ACID en PostgreSQL, solicita el cobro en Stripe y publica `order.created`.
- **Beneficios:** Controlador delgado y flujo transaccional coherente.
- **Limitaciones:** `CheckoutService` concentra múltiples colaboradores inyectados, por lo que requiere mantener las reglas de negocio dentro de los objetos de dominio delegados.
- **Relación con SOLID y arquitectura:** Aplica la **Ley de Demeter** y cohesión de casos de uso.
- **Archivos de respaldo:** `backend/src/modules/orders/application/services/checkout.service.ts`, `backend/src/modules/orders/presentation/controllers/checkout.controller.ts`.

##### 8. Decorator
- **Definición y propósito:** Apilar responsabilidades o cálculos adicionales sobre un objeto base de forma dinámica compartiendo la misma interfaz.
- **Problema que resuelve:** El cálculo comercial combina subtotal base, promociones por producto, cupón global, costo de envío e IGV (18 % en Perú); combinarlos mediante herencia o fórmulas monolíticas es rígido.
- **Módulo donde se aplica:** `carts` (`domain/services`).
- **Componentes participantes:** `PriceCalculator`, `BaseCatalogPriceCalculator`, `PriceCalculatorDecorator`, `ItemPromotionDiscountDecorator`, `CouponDiscountDecorator`, `ShippingCostDecorator`, `IgvPeru18TaxDecorator` y `OrderPricingService`.
- **Forma de aplicación en DataComp:** `OrderPricingService` encadena `BaseCatalogPriceCalculator → ItemPromotionDiscountDecorator → CouponDiscountDecorator → ShippingCostDecorator → IgvPeru18TaxDecorator`.
- **Funcionamiento dentro del proceso:** En carrito y checkout, cada decorador transforma el resultado acumulado del nivel previo y produce un desglose monetario trazable.
- **Beneficios:** Composición flexible de reglas comerciales y facilidad para sumar nuevos modificadores.
- **Limitaciones:** El resultado depende estrictamente del orden de apilamiento de los decoradores.
- **Relación con SOLID y arquitectura:** Cumple **SRP** y **OCP**.
- **Archivos de respaldo:** `backend/src/modules/carts/domain/services/pricing.service.ts`.

##### 9. Proxy
- **Definición y propósito:** Interponer un intermediario que controla el acceso a un recurso costoso para añadir caché y control de concurrencia.
- **Problema que resuelve:** Las lecturas públicas y administrativas de categorías, marcas y productos son altamente repetitivas frente a las escrituras.
- **Módulo donde se aplica:** `catalog` (`infrastructure`).
- **Componentes participantes:** `CatalogCacheProxy` y `CatalogService`.
- **Forma de aplicación en DataComp:** `CatalogService` canaliza consultas por espacios de nombres (`'categories'`, `'brands'`, `'products'`, `'admin_products'`) a través de `CatalogCacheProxy` con **TTL de 120 000 ms (120 s)** y *request coalescing* (`inflight`).
- **Funcionamiento dentro del proceso:** Sirve respuestas vigentes desde memoria, fusiona peticiones concurrentes por la misma clave e invalida prefijos automáticamente ante escrituras de catálogo o eventos `inventory.updated`.
- **Beneficios:** Baja latencia de lectura (`2.1 ms` en categorías y `8.6 ms` en productos en entorno local) y menor carga sobre PostgreSQL.
- **Limitaciones:** Caché local por proceso Node.js (no distribuido entre réplicas).
- **Relación con SOLID y arquitectura:** Cumple **SRP** y **OCP** separando caching de consultas de negocio.
- **Archivos de respaldo:** `backend/src/modules/catalog/infrastructure/catalog-cache.proxy.ts`, `backend/src/modules/catalog/application/services/catalog.service.ts`.

##### 10. Composite
- **Definición y propósito:** Tratar uniformemente objetos individuales y composiciones jerárquicas parte-todo mediante una interfaz común.
- **Problema que resuelve:** Permitir calcular precio, stock disponible (cuello de botella) y peso total tanto para un componente individual como para un combo o kit de hardware.
- **Módulo donde se aplica:** `catalog` (`domain/composites`).
- **Componentes participantes:** `SellableItem`, `SingleProductItem` y `ProductBundleComposite`.
- **Forma de aplicación en DataComp:** La jerarquía está modelada e implementada en el dominio (`getPrice()`, `getAvailableStock()`, `getTotalWeightKg()`, `flattenComponents()`), pero **su nivel de integración actual es parcial**: no se encuentra conectada a `CatalogService`, endpoints HTTP ni interfaz de tienda.
- **Funcionamiento dentro del proceso:** En su estado actual provee la abstracción de dominio lista para ser consumida cuando se habilite la gestión comercial de combos en catálogo.
- **Beneficios:** Evita condicionales `isBundle` y soporta combos anidados.
- **Limitaciones:** Uso no expuesto aún en flujos productivos de catálogo/checkout.
- **Relación con SOLID y arquitectura:** Cumple **LSP** y **OCP**.
- **Archivos de respaldo:** `backend/src/modules/catalog/domain/composites/sellable-item.composite.ts`.

##### 11. Bridge
- **Definición y propósito:** Desacoplar una abstracción documental de sus implementaciones de renderizado para que evolucionen de manera independiente.
- **Problema que resuelve:** Un mismo comprobante (`Boleta` o `Factura`) debe generarse como HTML A4 imprimible, texto plano o XML UBL 2.1 sin multiplicar subclases por combinación documento-formato.
- **Módulo donde se aplica:** `frontend` (`shared/lib`).
- **Componentes participantes:** `BusinessDocument<TData>`, `ComprobanteDocument`, `DocumentRenderer<TData>`, `HtmlA4ComprobanteRenderer`, `PlainTextComprobanteRenderer` y `SunatXmlComprobanteRenderer`.
- **Forma de aplicación en DataComp:** `ComprobanteDocument` recibe por composición un `DocumentRenderer<Comprobante>` y delega en él la generación al invocar `render()`.
- **Funcionamiento dentro del proceso:** Permite emitir la plantilla HTML A4 usada en impresión y envío PDF o formatos alternativos de texto/XML cambiando únicamente el renderizador inyectado (verificado por 4 tests en Vitest, `EV-013`).
- **Beneficios:** Extensible a nuevos formatos (CSV, ticket térmico) sin tocar la lógica del comprobante.
- **Limitaciones:** Introduce indirección adicional cuando solo se requiere un formato único.
- **Relación con SOLID y arquitectura:** Cumple **SRP**, **OCP** y composición sobre herencia en el frontend.
- **Archivos de respaldo:** `frontend/src/shared/lib/comprobante-template.ts`, `frontend/src/shared/lib/comprobante-template.test.ts`.

---

#### Análisis detallado de patrones de comportamiento

##### 12. Strategy
- **Definición y propósito:** Encapsular algoritmos intercambiables en tiempo de ejecución bajo una interfaz común.
- **Problema que resuelve:** Separar reglas incompatibles entre Retiro en Sede (`RETIRO` Chincha Alta) y Envío Nacional Shalom (`ENVIO`).
- **Módulo donde se aplica:** `orders` (`domain/strategies`).
- **Componentes participantes:** `DeliveryStrategy`, `PickupDeliveryStrategy`, `ShalomDeliveryStrategy` y `DeliveryStrategyResolver`.
- **Forma de aplicación en DataComp:** `CheckoutService` resuelve dinámicamente la estrategia según `deliveryMethod`.
- **Funcionamiento dentro del proceso:** Valida sede o agencia Shalom, calcula el costo logístico y devuelve `DeliveryResolution`.
- **Beneficios:** Elimina condicionales dispersos y facilita agregar nuevos couriers.
- **Limitaciones:** Requiere conocer el código de modalidad para resolver la estrategia.
- **Relación con SOLID y arquitectura:** Cumple **OCP**, **LSP** y **DIP**.
- **Archivos de respaldo:** `backend/src/modules/orders/domain/strategies/delivery.strategy.ts`.

##### 13. State
- **Definición y propósito:** Encapsular los estados válidos y transiciones permitidas de una entidad en objetos de estado autónomos.
- **Problema que resuelve:** Evitar saltos ilegales en el ciclo de vida de pedidos y envíos (por ejemplo, entregar a Shalom un pedido `RETIRO` o completar un pedido cancelado).
- **Módulo donde se aplica:** `orders` y `shipping` (`domain/states`).
- **Componentes participantes:** `OrderStateMachine` (4 estados: `PENDIENTE`, `CONFIRMADO`, `COMPLETADO`, `CANCELADO`) y `ShippingStateMachine` (6 estados: `PENDIENTE`, `PREPARANDO`, `LISTO_DESPACHO`, `ENTREGADO_A_SHALOM`, `ENTREGADO`, `CANCELADO`).
- **Forma de aplicación en DataComp:** Los servicios validan toda transición invocando `assertCanTransition(...)`.
- **Funcionamiento dentro del proceso:** `OrderStateMachine` controla el ciclo comercial y `ShippingStateMachine` exige `ENVIO` (con orden y código Shalom) para `ENTREGADO_A_SHALOM` mientras permite paso directo de `LISTO_DESPACHO` a `ENTREGADO` en `RETIRO`.
- **Beneficios:** Integridad estricta de estados y reglas centralizadas.
- **Limitaciones:** Exige mantener sincronizados los estados entre `pedidos` y `envios`.
- **Relación con SOLID y arquitectura:** Cumple **SRP** y protege invariantes de dominio.
- **Archivos de respaldo:** `backend/src/modules/orders/domain/states/order-state-machine.ts`, `backend/src/modules/shipping/domain/states/shipping-state-machine.ts`.

##### 14. Observer
- **Definición y propósito:** Desacoplar emisores de eventos de negocio de múltiples suscriptores que reaccionan de forma independiente.
- **Problema que resuelve:** Evitar dependencias circulares entre `Orders`/`Payments`/`Inventory` y los módulos de `Billing`, `Audit`, `Notifications`, `Operations` y `Catalog`.
- **Módulo donde se aplica:** `shared/application/events` y listeners en `audit`, `notifications`, `billing`, `operations` y `catalog`.
- **Componentes participantes:** `DomainEventBus`, `DomainAuditListener`, `DomainNotificationListener`, `BillingOrderListener`, `OperationsService` y `CatalogService`.
- **Forma de aplicación en DataComp:** Los emisores publican eventos tipados (`order.created`, `order.paid`, `stock.low`, `inventory.updated`, `receipt.issued`, `receipt.voided`, `shipping.status_changed`) en `DomainEventBus`.
- **Funcionamiento dentro del proceso:** Cada suscriptor ejecuta su reacción de forma aislada para no abortar la transacción principal si falla una notificación secundaria.
- **Beneficios:** Desacoplamiento modular y extensibilidad ante nuevos suscriptores.
- **Limitaciones:** Opera **exclusivamente en memoria dentro de un único proceso Node.js**; **no** es una infraestructura de mensajería distribuida (no ofrece cola persistente ni reintentos entre nodos).
- **Relación con SOLID y arquitectura:** Cumple **DIP** y **OCP** dentro del monolito modular.
- **Archivos de respaldo:** `backend/src/shared/application/events/domain-event-bus.service.ts`, `backend/src/modules/audit/application/listeners/domain-audit.listener.ts`, `backend/src/modules/notifications/application/listeners/domain-notification.listener.ts`, `backend/src/modules/billing/application/listeners/billing-order.listener.ts`.

##### 15. Chain of Responsibility
- **Definición y propósito:** Encadenar validadores independientes donde cada eslabón verifica una precondición y detiene el flujo ante el primer fallo.
- **Problema que resuelve:** Validar carrito, destino, reglas SUNAT y stock antes de abrir transacciones SQL con bloqueos `FOR UPDATE`.
- **Módulo donde se aplica:** `orders` (`domain/validators`).
- **Componentes participantes:** `CheckoutValidationChain`, `CartActiveValidationHandler`, `DeliveryParamsValidationHandler`, `BillingRulesValidationHandler` y `StockAvailabilityValidationHandler`.
- **Forma de aplicación en DataComp:** `CheckoutService` ejecuta `validationChain.validate(...)` al inicio del checkout.
- **Funcionamiento dentro del proceso:** Evalúa secuencialmente los 4 eslabones bajo estrategia *fail-fast* antes de persistir datos.
- **Beneficios:** Reglas modulares, ordenadas y fáciles de ampliar.
- **Limitaciones:** Sensible al orden de registro de los eslabones.
- **Relación con SOLID y arquitectura:** Cumple **SRP** y **OCP**.
- **Archivos de respaldo:** `backend/src/modules/orders/domain/validators/checkout-validation.chain.ts`.

##### 16. Command
- **Definición y propósito:** Encapsular una operación crítica como objeto autónomo para estandarizar su ejecución y trazabilidad.
- **Problema que resuelve:** Garantizar captura obligatoria de estado previo (`before`) y posterior (`after`) en `auditorias` al anular comprobantes.
- **Módulo donde se aplica:** `audit` y `billing` (`application/commands`).
- **Componentes participantes:** `AuditableCommand<T>`, `AuditedCommandBus` y `VoidReceiptCommand`.
- **Forma de aplicación en DataComp:** `BillingService` ejecuta la anulación de comprobantes a través de `AuditedCommandBus.execute(new VoidReceiptCommand(...))`.
- **Funcionamiento dentro del proceso:** Captura `before`, ejecuta la anulación transaccional, extrae `after` y persiste la auditoría uniformemente.
- **Beneficios:** Trazabilidad estandarizada en operaciones sensibles.
- **Limitaciones:** Aplicado explícitamente en anulación de comprobantes (el resto de escrituras usan `PrismaService.$extends`).
- **Relación con SOLID y arquitectura:** Cumple **SRP** y separa preocupaciones transversales.
- **Archivos de respaldo:** `backend/src/modules/audit/application/commands/audited-command-bus.ts`, `backend/src/modules/billing/application/commands/void-receipt.command.ts`.

##### 17. Template Method
- **Definición y propósito:** Fijar el esqueleto invariante de un algoritmo en una clase base delegando pasos especializados a subclases.
- **Problema que resuelve:** Garantizar que todo webhook de pasarela valide firma e idempotencia en `pago_eventos` antes de alterar pedidos.
- **Módulo donde se aplica:** `payments` (`application/webhooks`).
- **Componentes participantes:** `AbstractWebhookProcessor` y `StripeWebhookProcessor`.
- **Forma de aplicación en DataComp:** `AbstractWebhookProcessor.process()` ejecuta 5 pasos fijos (verificar firma, extraer ID/tipo, validar idempotencia, despachar negocio, marcar procesado/error) delegando la lógica específica a `StripeWebhookProcessor`.
- **Funcionamiento dentro del proceso:** Ante `POST /api/v1/webhooks/stripe`, `StripeWebhookProcessor` verifica la firma usando `PaymentProviderRegistry` y reconcilia pagos sin reescribir el control de idempotencia.
- **Beneficios:** Seguridad e idempotencia uniformes sin duplicación.
- **Limitaciones:** Acoplamiento por herencia entre clase base y subclase.
- **Relación con SOLID y arquitectura:** Cumple **OCP** y principio de Inversión de Control.
- **Archivos de respaldo:** `backend/src/modules/payments/application/webhooks/abstract-webhook.processor.ts`.

##### 18. Memento
- **Definición y propósito:** Capturar instantáneas inmutables del estado de un objeto para permitir su reversión sin exponer detalles internos.
- **Problema que resuelve:** Proteger `configuracion_tienda` (RUC, IGV, estado operativo) frente a cambios administrativos erróneos.
- **Módulo donde se aplica:** `settings` (`domain/memento` y `application/services`).
- **Componentes participantes:** `StoreSettingsMemento`, `ConfigHistoryCaretaker` y `SettingsService`.
- **Forma de aplicación en DataComp:** `SettingsService.updateSettings()` guarda una instantánea congelada (`Object.freeze`) antes de actualizar y expone `restoreLastSnapshot()`.
- **Funcionamiento dentro del proceso:** Mantiene una pila cronológica de configuraciones previas para rollback inmediato.
- **Beneficios:** Reversión rápida ante errores de configuración fiscal/comercial.
- **Limitaciones:** Las instantáneas viven **exclusivamente en memoria del proceso** y se pierden al reiniciar el contenedor; **no constituye un historial persistente en base de datos** (nivel parcial).
- **Relación con SOLID y arquitectura:** Preserva encapsulamiento y **SRP**.
- **Archivos de respaldo:** `backend/src/modules/settings/domain/memento/store-settings.memento.ts`, `backend/src/modules/settings/application/services/settings.service.ts`.

##### 19. Iterator
- **Definición y propósito:** Recorrer secuencialmente colecciones extensas sin exponer la mecánica interna de paginación o acceso a datos.
- **Problema que resuelve:** Evitar cargar en RAM toda la tabla `movimientos_inventario` (Kardex) o degradar PostgreSQL con `OFFSET` elevados.
- **Módulo donde se aplica:** `inventory` (`domain/iterators`).
- **Componentes participantes:** `InventoryMovementIterator` y `InventoryService`.
- **Forma de aplicación en DataComp:** `InventoryMovementIterator.iterateMovements(batchSize = 200)` implementa un `AsyncGenerator` con paginación por cursor (`cursor: { id }`), acotando `safeBatchSize` entre `10` y `1000`.
- **Funcionamiento dentro del proceso:** Entrega lotes controlados para exportación Kardex CSV manteniendo consumo de memoria acotado al tamaño de un único lote **$O(B)$** (constante respecto al total $N$ de filas, sin afirmar $O(1)$ absoluto independiente de $B$).
- **Beneficios:** Escalabilidad en exportaciones históricas y eliminación de `OFFSET`.
- **Limitaciones:** Requiere orden estable por `id` y realiza múltiples consultas secuenciales por lote.
- **Relación con SOLID y arquitectura:** Cumple **SRP**.
- **Archivos de respaldo:** `backend/src/modules/inventory/domain/iterators/inventory-movement.iterator.ts`.

##### 20. Visitor
- **Definición y propósito:** Separar algoritmos analíticos de las estructuras de datos visitadas mediante doble despacho (*double dispatch*).
- **Problema que resuelve:** Calcular reportes tributarios SUNAT y valorización de almacén sin sobrecargar entidades de dominio con lógica contable.
- **Módulo donde se aplica:** `shared` (`domain/visitors`).
- **Componentes participantes:** `AnalyticsVisitable` (`accept`), `OrderAnalyticsElement`, `InventoryAnalyticsElement`, `BusinessAnalyticsVisitor`, `TaxDeclarationVisitor` e `InventoryValuationVisitor`.
- **Forma de aplicación en DataComp:** Cada elemento implementa `accept(visitor)` invocando `visitor.visitOrder(this)` o `visitor.visitInventoryItem(this)`.
- **Funcionamiento dentro del proceso:** Recorre colecciones de pedidos o inventario acumulando totales fiscales o valorización y alertas de stock crítico sin modificar las entidades base.
- **Beneficios:** Extensible a nuevos reportes contables agregando nuevos visitantes.
- **Limitaciones:** Agregar un nuevo tipo de elemento visitable requiere actualizar la interfaz del visitante.
- **Relación con SOLID y arquitectura:** Cumple **SRP** y **OCP**.
- **Archivos de respaldo:** `backend/src/shared/domain/visitors/business-analytics.visitor.ts`.

---

#### Patrones GoF no implementados en la versión actual

Del catálogo clásico de 23 patrones GoF, **3 patrones no se encuentran implementados** y **no se contabilizan** en el total implementado:

1. **Flyweight (Estructural):** Con ~450 SKUs, `CatalogCacheProxy` cubre la latencia de lectura sin requerir separación de estado intrínseco y extrínseco.
2. **Interpreter (Comportamiento):** Las reglas actuales de cupones, filtros y validación tributaria se resuelven mediante modelo relacional, `Builder` y `Decorator` sin requerir un lenguaje DSL interpretable.
3. **Mediator (Comportamiento):** Se evita un mediador central monolítico combinando `Facade` (coordinación síncrona de checkout) y `Observer` (`DomainEventBus` asíncrono en memoria).

---

#### Diagramas arquitectónicos de patrones GoF

##### Diagrama 1 — Mapa general de patrones GoF en DataComp

```mermaid
flowchart TB
    subgraph FE["Frontend (React 19 + TypeScript + Vite)"]
        UI["AdminComprobantesSection / Storefront"]
        BR["Bridge: ComprobanteDocument\n(HtmlA4 | PlainText | SunatXml UBL 2.1)"]
        UI --> BR
    end

    subgraph API["Backend NestJS (IoC Singleton: PrismaService, DomainEventBus, CatalogCacheProxy)"]
        CH["Facade: CheckoutService"]
        CO["Chain of Responsibility:\nCheckoutValidationChain (4 eslabones)"]
        ST["Strategy: DeliveryStrategyResolver\n(Pickup | Shalom)"]
        DC["Decorator: OrderPricingService\n(Base -> Promo -> Coupon -> Shipping -> IGV 18%)"]
        WH["Template Method:\nAbstractWebhookProcessor -> StripeWebhookProcessor"]
        AF["Abstract Factory:\nPaymentProviderRegistry -> StripePaymentProviderFactory"]
        AD["Adapter (Ports & Adapters):\nStripe | PrismaStock | Google | Argon2 | JWT | Clock"]
        BL["Factory Method:\nReceiptIssuerFactory (BOLETA | FACTURA)"]
        CM["Command:\nAuditedCommandBus -> VoidReceiptCommand"]
        SH["State:\nShippingStateMachine"]
        OR["State:\nOrderStateMachine"]
        CA["Catalog:\nProxy (TTL 120s) + Builder + Prototype + Composite (parcial)"]
        SE["Memento (en memoria):\nStoreSettingsMemento + ConfigHistoryCaretaker"]
        IN["Iterator:\nInventoryMovementIterator (cursor O(B))"]
        VI["Visitor:\nTaxDeclarationVisitor | InventoryValuationVisitor"]
    end

    subgraph BUS["Observer (en memoria): DomainEventBus"]
        EV["Eventos Tipados:\norder.created | order.paid | stock.low\ninventory.updated | receipt.issued | shipping.status_changed"]
        AU["DomainAuditListener -> auditorias"]
        NO["DomainNotificationListener -> notificaciones"]
        BO["BillingOrderListener -> comprobantes"]
        OP["OperationsService / CatalogService"]
        EV --> AU
        EV --> NO
        EV --> BO
        EV --> OP
    end

    UI --> CH
    CH --> CO
    CH --> ST
    CH --> DC
    CH --> AD
    CH -.-> EV
    WH --> AF
    WH --> OR
    OR -.-> EV
    BL --> CM
    BL -.-> EV
    SH -.-> EV
    IN -.-> EV
```

##### Diagrama 2 — Secuencia end-to-end del checkout, pago y reacciones por eventos

```mermaid
sequenceDiagram
    actor C as Cliente
    participant CS as CheckoutService (Facade)
    participant CH as CheckoutValidationChain (CoR)
    participant ST as DeliveryStrategyResolver (Strategy)
    participant PR as OrderPricingService (Decorator)
    participant AD as PrismaStockReservation + StripePayment (Adapter)
    participant BUS as DomainEventBus (Observer en memoria)
    participant WH as StripeWebhookProcessor (Template Method)
    participant AF as PaymentProviderRegistry (Abstract Factory)
    participant PS as PaymentsService + OrderStateMachine (State)
    participant OB as Billing / Audit / Notification Listeners

    C->>CS: POST /api/v1/checkout
    CS->>CH: validate(carrito, entrega, facturación, stock)
    CH-->>CS: Validación conforme
    CS->>ST: resolve(deliveryMethod)
    ST-->>CS: DeliveryResolution
    CS->>PR: calculatePricing(Base -> Promo -> Coupon -> Shipping -> IGV)
    PR-->>CS: Desglose monetario final
    CS->>AD: Transacción ACID (Pedido + Reserva FOR UPDATE + Pago Stripe)
    AD-->>CS: Pedido creado + datos de pago sandbox
    CS->>BUS: publish("order.created")
    BUS-->>OB: Notificación de pedido creado
    CS-->>C: Respuesta checkout

    Note over WH,PS: Confirmación asíncrona mediante Webhook Stripe
    WH->>AF: getFactory("stripe").createWebhookVerifier()
    AF-->>WH: Firma verificada
    WH->>PS: reconcilePayment(pi.id, amount)
    PS->>PS: OrderStateMachine.assertCanTransition(PENDIENTE -> CONFIRMADO)
    PS->>BUS: publish("order.paid")
    BUS-->>OB: Emitir comprobante (Factory Method), auditar y notificar
```

##### Diagrama 3 — Abstract Factory: familia coherente de pasarelas de pago

```mermaid
classDiagram
    class PaymentProviderRegistry {
        +register(factory: PaymentProviderFactory) void
        +getFactory(providerCode: string) PaymentProviderFactory
    }
    class PaymentProviderFactory~TEvent~ {
        <<interface>>
        +readonly providerCode: string
        +createChargeClient() PaymentChargeClient
        +createWebhookVerifier() PaymentWebhookVerifier~TEvent~
        +createRefundClient() PaymentRefundClient
    }
    class StripePaymentProviderFactory {
        +providerCode = "stripe"
        +createChargeClient() PaymentChargeClient
        +createWebhookVerifier() PaymentWebhookVerifier
        +createRefundClient() PaymentRefundClient
    }
    class PaymentChargeClient {
        <<interface>>
        +createChargeIntent(...)
        +createCheckoutSession(...)
        +retrieveCheckoutSession(...)
    }
    class PaymentWebhookVerifier~TEvent~ {
        <<interface>>
        +verifyAndParse(...)
    }
    class PaymentRefundClient {
        <<interface>>
        +cancelPendingIntent(...)
        +createRefund(...)
    }

    PaymentProviderRegistry o--> PaymentProviderFactory : gestiona
    PaymentProviderFactory <|.. StripePaymentProviderFactory
    StripePaymentProviderFactory ..> PaymentChargeClient : crea
    StripePaymentProviderFactory ..> PaymentWebhookVerifier : crea
    StripePaymentProviderFactory ..> PaymentRefundClient : crea
```

##### Diagrama 4 — Patrón Bridge en renderizado multi-formato de comprobantes (Frontend)

```mermaid
classDiagram
    class BusinessDocument~TData~ {
        <<abstract>>
        #renderer: DocumentRenderer~TData~
        +render()* string
    }
    class ComprobanteDocument {
        -comprobante: Comprobante
        +render() string
    }
    class DocumentRenderer~TData~ {
        <<interface>>
        +render(data: TData) string
    }
    class HtmlA4ComprobanteRenderer {
        +render(data: Comprobante) string
    }
    class PlainTextComprobanteRenderer {
        +render(data: Comprobante) string
    }
    class SunatXmlComprobanteRenderer {
        +render(data: Comprobante) string
    }

    BusinessDocument <|-- ComprobanteDocument
    BusinessDocument o--> DocumentRenderer : bridge
    DocumentRenderer <|.. HtmlA4ComprobanteRenderer
    DocumentRenderer <|.. PlainTextComprobanteRenderer
    DocumentRenderer <|.. SunatXmlComprobanteRenderer
```

##### Diagrama 5 — Patrón Observer: eventos de dominio y observadores en memoria

```mermaid
flowchart LR
    subgraph Emisores["Módulos Emisores"]
        E1[CheckoutService / PaymentsService]
        E2[BillingService]
        E3[ShippingService]
        E4[InventoryService]
    end

    BUS["DomainEventBus\n(Bus tipado en memoria — proceso único Node.js)"]

    subgraph Observadores["Observadores Concretos"]
        O1["BillingOrderListener\n(Emite Boleta/Factura)"]
        O2["DomainAuditListener\n(Persiste en auditorias)"]
        O3["DomainNotificationListener\n(Persiste en notificaciones)"]
        O4["OperationsService\n(Alertas de stock bajo)"]
        O5["CatalogService\n(Invalida CatalogCacheProxy)"]
    end

    E1 -->|order.created / order.paid| BUS
    E2 -->|receipt.issued / receipt.voided| BUS
    E3 -->|shipping.status_changed| BUS
    E4 -->|inventory.updated / stock.low| BUS

    BUS --> O1
    BUS --> O2
    BUS --> O3
    BUS --> O4
    BUS --> O5
```

---

### 4.5.7. Diferencias entre el diseño documentado y la implementación real

1. **Lenguaje frontend:** el informe base menciona React/JavaScript; la implementación real utiliza **React 19 + TypeScript**.
2. **Arquitectura SaaS multi-tenant:** descrita en el informe base, pero **no implementada** en base de datos ni en lógica de negocio (el sistema opera en modo single-tenant para DataComp).
3. **Módulo de ayuda social (equipos reacondicionados):** mencionado en el alcance original, pero **no implementado**.
4. **Infraestructura cloud (Vercel / Render / Supabase):** no existe despliegue productivo activo verificado en esos proveedores; el sistema cuenta con contenerización completa en Docker (`postgres`, `backend`, `frontend`), despliegue local vía Docker Compose y preparación de variables/esquema Prisma para Supabase.
5. **Funcionalidades adicionales implementadas más allá del informe base:** Libro de Reclamaciones Virtual INDECOPI, gestión de Garantías RMA con número de serie, alertas de reposición de stock, cotización formal PDF B2B, exportación CSV contable/Kardex y burbuja flotante de WhatsApp configurable.

---

## 4.6. Pruebas y Validación del Sistema

### 4.6.1. Pruebas Funcionales

Evaluadas el **2026-12-05** sobre el entorno local contenerizado con Docker Compose (`http://localhost` y `http://localhost:3000`) usando cuentas y datos ficticios (`qa.cap4.test@example.com`, `qa.cap4.cart2@example.com`), eliminando los registros de prueba al concluir. No se realizaron cargos reales en Stripe.

Para garantizar rigor metodológico, cada caso distingue explícitamente su **método de verificación**:
- **Prueba funcional HTTP ejecutada en vivo (8 casos):** `PF-01`, `PF-02`, `PF-03`, `PF-04`, `PF-05`, `PF-07`, `PF-15`, `PF-18`.
- **Consulta a registros existentes en base de datos (1 caso):** `PF-14` (`EV-014`: verificación sobre pedidos reales almacenados en PostgreSQL; no se ejecutó creación ni transición nueva en vivo).
- **Prueba unitaria automatizada (1 caso):** `PF-16` (`EV-013`: verificado mediante 4 tests Vitest en `comprobante-template.test.ts`; no se ejecutó emisión HTTP en vivo).
- **Inspección de código o preservación de datos sin ejecución (5 casos):** `PF-06`, `PF-08`, `PF-12`, `PF-13`, `PF-17`. **Ninguna inspección de código se contabiliza como prueba funcional ejecutada.**
- **Bloqueados por dependencias externas de webhook (3 casos):** `PF-09`, `PF-10`, `PF-11`.

| ID | Caso de prueba | Método de verificación | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| PF-01 | Registro de cliente con datos válidos | Prueba funcional HTTP en vivo | Creación de cuenta y emisión de JWT | `OK (accessToken emitido)` | **Aprobado** | EV-007 |
| PF-02 | Inicio de sesión cliente y administrador | Prueba funcional HTTP en vivo | Emisión de tokens con roles diferenciados | `OK (Customer + Admin JWT)` | **Aprobado** | EV-007 |
| PF-03 | Acceso de cliente a endpoint administrativo (`/admin/users`) | Prueba funcional HTTP en vivo | Denegación `403 Forbidden` | `HTTP 403` | **Aprobado** | EV-007 |
| PF-04 | Búsqueda y filtrado público vía Nginx (`/api/v1/products?search=ASUS&limit=5`) | Prueba funcional HTTP en vivo | `HTTP 200` con resultados acordes | `HTTP 200 (total=84, items=5)` | **Aprobado** | EV-007 |
| PF-05 | Alta, modificación y eliminación de ítems en carrito (`POST`/`PATCH`/`DELETE`) | Prueba funcional HTTP en vivo | Actualización coherente del carrito | `OK (qty 1 → 2 → 0 ítems)` | **Aprobado** | Verificación terminal *(ver nota EV-007)* |
| PF-06 | Checkout completo con datos válidos | No ejecutado | Creación de pedido y sesión Stripe | No ejecutado para evitar alterar stock/pedidos activos sin sandbox webhook | **No ejecutado** | — |
| PF-07 | Carrito/checkout con stock insuficiente (`quantity: 99999`) | Prueba funcional HTTP en vivo | Rechazo con `400 Bad Request` | `HTTP 400` | **Aprobado** | EV-007 |
| PF-08 | Reserva temporal de inventario (`FOR UPDATE` y TTL) | Inspección de código únicamente | Bloqueo `FOR UPDATE` y reserva con TTL | Lógica revisada en `PrismaStockReservationAdapter` y triggers SQL; no ejecutado en flujo vivo (no contabilizado como prueba ejecutada) | **No ejecutado** | — |
| PF-09 | Pago de prueba aprobado (Stripe) | Bloqueado | Cambio de estado tras webhook válido | Bloqueado por falta de `STRIPE_WEBHOOK_SECRET` real de Stripe CLI | **Bloqueado** | — |
| PF-10 | Pago de prueba rechazado (Stripe) | Bloqueado | Sin confirmación indebida del pedido | Bloqueado por falta de Stripe CLI webhook activo | **Bloqueado** | — |
| PF-11 | Webhook duplicado (idempotencia) | Bloqueado (inspección de código + sin disparo live) | Sin duplicar efectos | Mecanismo `pago_eventos` presente en `AbstractWebhookProcessor`; bloqueado sin firma live | **Bloqueado** | — |
| PF-12 | Registro de compra a proveedor | No ejecutado (consulta informativa BD) | Creación de orden de compra | 18 compras existentes en BD; no se creó compra nueva para preservar stock local | **No ejecutado** | — |
| PF-13 | Recepción de compra y registro en Kardex | No ejecutado (consulta informativa BD) | Incremento único de stock y movimiento Kardex | 523 movimientos existentes en BD; no se ejecutó recepción nueva para preservar stock | **No ejecutado** | — |
| PF-14 | Preparación y despacho (Chincha Alta / Shalom) | Consulta a registros existentes en BD | Registro coherente de modalidad y estados | 5 pedidos verificados en PostgreSQL (`3 RETIRO`, `2 ENVIO`); sin ejecución de flujo nuevo en vivo | **Aprobado** *(consulta BD)* | EV-014 |
| PF-15 | Consulta de pedidos propios por cliente (`/orders/me`) | Prueba funcional HTTP en vivo | Solo pedidos propios del cliente autenticado | `HTTP 200 (count=0)` para cuenta nueva | **Aprobado** | EV-007 |
| PF-16 | Generación de comprobante interno y formatos de salida | Prueba unitaria automatizada (Vitest) | Emisión/renderizado Boleta y Factura (HTML A4, texto, XML UBL 2.1) | 4 pruebas unitarias aprobadas en `comprobante-template.test.ts`; sin ejecución HTTP en vivo | **Aprobado** *(prueba unitaria)* | EV-013 |
| PF-17 | Cancelación de pedido | Inspección de código únicamente | Liberación de reserva según estado | Reglas revisadas en `OrderStateMachine`; no ejecutado sobre pedidos existentes (no contabilizado como prueba ejecutada) | **No ejecutado** | — |
| PF-18 | Acceso administrativo a módulos protegidos (`orders`, `inventory`, `audits`, `claims`, `rma`) | Prueba funcional HTTP en vivo | `HTTP 200` con totales reales | `OK (orders=5, inv=450, audits=52, claims=3, rma=3)` | **Aprobado** | Verificación terminal *(ver nota EV-007)* |

> **Nota de trazabilidad sobre `EV-007` (`api_functional_security_tests_20261205.json`):** El archivo JSON registra directamente los resultados aprobados de `PF-01`, `PF-02`, `PF-03`, `PF-04`, `PF-07`, `PF-15`, `SEG-01`, `SEG-03` y `SEG-04`. En esa primera corrida automatizada, `PF-05`, `PF-18` y `SEG-05` consultaron rutas preliminares; posteriormente fueron verificados contra las rutas reales de la API (`PF-05`: OK, `PF-18`: OK en terminal; y `SEG-05`: `HTTP 500` registrado en `EV-015` y hallazgo `H-005`).

**Totales exactos del apartado 4.6.1 (18 casos):** **10 aprobados** (8 pruebas funcionales HTTP en vivo + 1 consulta a registros existentes en BD + 1 prueba unitaria automatizada), **5 no ejecutados**, **3 bloqueados** y **0 fallidos**.

---

### 4.6.2. Pruebas de Integración y Unitarias

- **Pruebas unitarias automatizadas (Frontend — Vitest `v5.1.2`, `EV-013`):** **4 archivos / 12 pruebas aprobadas (0 fallidas)** (`product.mapper.test.ts`, `token-storage.test.ts`, `api-error.mapper.test.ts`, `comprobante-template.test.ts`).
- **Compilación y análisis estático:** `tsc --noEmit` (frontend), `vite build` (frontend), `nest build` (backend) y `prisma validate` finalizaron con código `0`.
- **Integración Frontend (Nginx) ↔ Backend (NestJS) ↔ PostgreSQL 16:** verificada en vivo (`GET http://localhost/healthz` → `ok`, `GET http://localhost:3000/api/v1/health` → `ok`, `GET http://localhost/api/v1/products?limit=1` → `447` productos activos).
- **Pruebas automatizadas E2E de backend (`supertest`):** no existen suites `.spec.ts` ejecutadas en esta revisión (`H-011`).

---

### 4.6.3. Pruebas de Seguridad

| ID | Prueba de seguridad | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|
| SEG-01 | Acceso sin autenticación a `/api/v1/admin/orders` | `401 Unauthorized` | `HTTP 401` | **Aprobado** | EV-007 |
| SEG-02 | Acceso con rol Cliente a `/api/v1/admin/users` | `403 Forbidden` | `HTTP 403` | **Aprobado** | EV-007 *(validado en PF-03)* |
| SEG-03 | Acceso de Cliente a pedido ajeno (`/api/v1/orders/24`) | `403/404` | `HTTP 403` | **Aprobado** | EV-007 |
| SEG-04 | Envío de campo no permitido (`forbidNonWhitelisted`) | `400 Bad Request` | `HTTP 400` | **Aprobado** | EV-007 |
| SEG-05 | Webhook Stripe con firma inválida (`/api/v1/webhooks/stripe`) | `400 Bad Request` | `HTTP 500` (rechazado sin procesar, pero código HTTP incorrecto) | **Fallido** *(H-005)* | EV-015 |
| SEG-06 | Ausencia de `.env`, secretos y `localhost:3000` en imágenes Docker | `0` archivos `.env`, `0` secretos | `0` `.env` y `0` credenciales privadas en imágenes `frontend` y `backend` | **Aprobado** | Inspección Docker |
| SEG-07 | Revisión de dependencias (`npm audit`) | Sin vulnerabilidades críticas/altas | Backend: `12` (`4 low, 1 mod, 6 high, 1 crit`); Frontend: `5` (`1 mod, 4 high`) | **Fallido** *(H-006)* | `npm audit` |

---

### 4.6.4. Pruebas de Rendimiento

> **Entorno de medición:** máquina local Windows con Docker Desktop (3 contenedores: Nginx, NestJS y PostgreSQL 16 en red local). **Estas cifras corresponden exclusivamente a entorno local de desarrollo/pruebas y no representan métricas de producción.**

| Endpoint evaluado | Ejecuciones | Mínimo (ms) | Promedio (ms) | Máximo (ms) |
|---|---:|---:|---:|---:|
| `GET http://localhost/` (SPA Nginx) | 5 | 1.0 | **7.1** | 30.0 |
| `GET http://localhost/api/v1/products?limit=20` (vía Nginx) | 5 | 5.3 | **8.6** | 20.5 |
| `GET http://localhost/api/v1/categories` (vía Nginx) | 5 | 1.9 | **2.1** | 2.3 |
| `GET http://localhost:3000/api/v1/admin/orders?limit=50` | 5 | 11.0 | **12.6** | 17.7 |
| `GET http://localhost:3000/api/v1/admin/inventory?limit=100` | 5 | 15.9 | **16.6** | 17.2 |
| `GET http://localhost:3000/api/v1/admin/audits?limit=50` | 5 | 11.9 | **12.7** | 14.5 |

**Consumo de recursos medido (`docker stats --no-stream` — `EV-009`):**
- `datacomp-frontend`: CPU `0.00 %` · RAM `29.86 MiB`
- `datacomp-backend`: CPU `0.15 %` · RAM `80.79 MiB`
- `datacomp-postgres`: CPU `0.02 %` · RAM `55.21 MiB`

---

### 4.6.5. Validación de Accesibilidad Web

Los resultados detallados se encuentran en el **Apartado 4.4.2** (evidencias `EV-001` a `EV-006`) tomando **criterios seleccionados de WCAG 2.1 niveles A y AA** como referencia, sin declarar conformidad total:

- **Total de criterios contemplados:** **10** (9 evaluados + 1 bloqueado).
- **Aprobados (3):** idioma de página (`3.1.1` — `lang="es"`), textos alternativos (`1.1.1` — `0` imágenes sin `alt`) y diseño adaptable sin desbordamiento horizontal (`1.4.10` — `overflowX: false`).
- **Parciales (5):** estructura semántica/landmarks (`1.3.1`), etiquetas de formularios (`1.3.1` / `3.3.2`), nombres accesibles en botones icon-only (`4.1.2`), navegación por teclado/foco visible (`2.1.1` / `2.4.7`) y contraste de color (`1.4.3`).
- **Fallidos (1):** mensajes dinámicos y alertas (`4.1.3` — `0` regiones `aria-live`, `role="alert"` o `role="status"`).
- **Bloqueados (1):** prueba manual con lector de pantalla (NVDA / JAWS).

---

### 4.6.6. Resumen Consolidado de Resultados de Pruebas

| Tipo de prueba | Total | Aprobados | Parciales | Fallidos | No ejecutados | Bloqueados | Observaciones y desglose por método |
|---|---:|---:|---:|---:|---:|---:|---|
| Funcionales (`PF-01`..`PF-18`) | 18 | 10 | 0 | 0 | 5 | 3 | **10 aprobados** = 8 pruebas HTTP en vivo + 1 consulta BD (`PF-14`, `EV-014`) + 1 prueba unitaria Vitest (`PF-16`, `EV-013`). **5 no ejecutados** (`PF-06`, `PF-08`, `PF-12`, `PF-13`, `PF-17`). **3 bloqueados** (`PF-09`, `PF-10`, `PF-11`). |
| Integración y Unitarias | 15 | 15 | 0 | 0 | 0 | 0 | 12 pruebas unitarias Vitest (`EV-013`) + 3 integraciones en vivo Nginx/API/PostgreSQL; sin suite E2E backend (`H-011`). |
| Seguridad (`SEG-01`..`SEG-07`) | 7 | 5 | 0 | 2 | 0 | 0 | Fallos reales: `SEG-05` (`HTTP 500` en `EV-015`, `H-005`) y `SEG-07` (`npm audit`, `H-006`). |
| Rendimiento (local) | 6 | 6 | 0 | 0 | 0 | 0 | Entorno local Docker (`EV-008`, promedios `2.1–16.6 ms`); sin pruebas de carga multiusuario en nube. |
| Accesibilidad (4.4.2 / WCAG 2.1 A-AA) | 10 | 3 | 5 | 1 | 0 | 1 | Coincide exactamente con 4.4.2 y 4.6.5: 3 aprobados, 5 parciales, 1 fallido (`4.1.3`), 1 bloqueado (lector de pantalla). No declara conformidad total. |

---

## 4.7. Despliegue e Implementación en la Nube

Este apartado distingue explícitamente cuatro niveles operativos:

1. **Contenerización mediante Docker:** **Implementada y verificada** (3 `Dockerfile`).
2. **Despliegue local mediante Docker Compose:** **Activo y verificado** en `http://localhost` y `http://localhost:3000` (`EV-010`, `EV-011`).
3. **Preparación de infraestructura cloud:** **Parcial** (variables de entorno y esquema Prisma preparados para conexión directa/pooler de Supabase).
4. **Despliegue productivo en la nube (Vercel / Render / Supabase):** **No implementado ni verificado** en el entorno evaluado (`H-007`).

### 4.7.1. Preparación del Entorno y Variables de Configuración

Se centralizaron todas las URLs y secretos en tres archivos (`.env` raíz, `backend/.env`, `frontend/.env`). **Ningún valor secreto se incluye a continuación:**

| Ámbito | Variable | Finalidad |
|---|---|---|
| Base de datos / Docker | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` | Credenciales y puerto de PostgreSQL 16 local |
| Backend | `NODE_ENV`, `PORT`, `ENABLE_SWAGGER` | Modo de ejecución, puerto HTTP y habilitación de Swagger |
| Backend (BD) | `DATABASE_URL`, `DIRECT_URL` | Conexión Prisma (pooler/transaccional y conexión directa para migraciones) |
| Backend (URLs) | `FRONTEND_ORIGIN`, `CORS_ORIGIN` | Origen del frontend para redirecciones de checkout y lista blanca CORS |
| Backend (Seguridad) | `JWT_SECRET`, `JWT_EXPIRATION`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRATION`, `DATA_ENCRYPTION_KEY` | Firma/expiración de tokens JWT y cifrado AES de clave Shalom |
| Backend (Integraciones) | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_CLIENT_ID`, `RENIEC_API_TOKEN` | Pasarela Stripe, verificación OAuth Google y consulta opcional DNI/RUC |
| Backend (Correo) | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Envío SMTP de comprobantes PDF, alertas de stock y recuperación |
| Frontend (Build) | `VITE_API_ORIGIN`, `VITE_API_PREFIX`, `VITE_GOOGLE_CLIENT_ID`, `VITE_STRIPE_PUBLISHABLE_KEY`, `VITE_WHATSAPP_NUMBER`, `FRONTEND_PORT` | Configuración pública inyectada en compilación Vite y puerto de Nginx |

### 4.7.2. Contenerización con Docker y Despliegue Local con Docker Compose

Implementada y verificada mediante **3 Dockerfiles** y `docker-compose.yml`:

- **`database/Dockerfile`:** `postgres:16-alpine`, copia `0001_baseline/migration.sql` e `init_sequence.sql` en `/docker-entrypoint-initdb.d/`, expone `5432` con `HEALTHCHECK` (`pg_isready`) y volumen persistente `postgres_data`.
- **`backend/Dockerfile`:** multi-stage `node:22-alpine` con Chromium/fuentes para Puppeteer, `npm ci --omit=dev`, usuario no privilegiado `USER node`, carpeta `/app/uploads` (volumen `backend_uploads`), puerto `3000` y `HEALTHCHECK` en `/api/v1/health`.
- **`frontend/Dockerfile`:** multi-stage `node:22-alpine` → `nginx:1.27-alpine`, compila SPA Vite sin `.env` locales (excluidos por `.dockerignore`), configura proxy inverso `/api/` y `/uploads/` hacia `backend:3000`, fallback SPA y `HEALTHCHECK` en `/healthz`.

```mermaid
flowchart LR
  User((Navegador Cliente / Admin)) -->|HTTP :80| Nginx["datacomp-frontend\n(nginx:1.27-alpine)"]
  Nginx -->|SPA /assets| Static[Build Vite React 19]
  Nginx -->|/api/* y /uploads/*| API["datacomp-backend\n(node:22-alpine + Chromium)\n:3000"]
  API -->|Prisma ORM :5432| DB["datacomp-postgres\n(postgres:16-alpine)"]
  API -.-> Vol1[(backend_uploads)]
  DB -.-> Vol2[(postgres_data)]
```

### 4.7.3. Preparación de Infraestructura Cloud vs. Despliegue Productivo en la Nube

- **Configuración preparada:** `backend/prisma/schema.prisma` declara `url` y `directUrl`, y las plantillas de entorno contemplan cadenas de conexión para PostgreSQL gestionado (como Supabase), además de desacoplar `FRONTEND_ORIGIN`, `CORS_ORIGIN` y `VITE_API_ORIGIN`.
- **Estado real en la nube:** **No existe despliegue productivo activo verificado en Vercel, Render ni Supabase.** Las configuraciones preparadas no equivalen a servicios desplegados (`H-007`).

### 4.7.4. Dominio y Seguridad HTTPS

- **Dominio público y TLS productivo:** **No implementado** en el entorno actual (acceso exclusivo vía `http://localhost` sin certificado TLS/HTTPS público).
- **Cabeceras HTTP verificadas en Nginx (`EV-012`):** activas `Cross-Origin-Opener-Policy`, `Referrer-Policy`, `X-Content-Type-Options` y `X-Frame-Options`; pendientes `Strict-Transport-Security (HSTS)` y `Content-Security-Policy (CSP)` para producción HTTPS (`H-007`).

### 4.7.5. Verificación del Despliegue Local Contenerizado

Verificada sobre Docker Compose local (`EV-010`, `EV-011`):
- Los 3 contenedores (`datacomp-frontend`, `datacomp-backend` y `datacomp-postgres`) en estado `healthy`.
- Frontend accesible en `:80` (`/healthz` → `ok` y `/admin-login` operativo bajo Nginx).
- API saludable en `/api/v1/health` y proxy inverso Nginx respondiendo `447` productos activos desde PostgreSQL.

### 4.7.6. Flujo de Publicación y Automatización CI/CD

- **Automatización CI/CD:** **No implementado** (sin `.github/workflows` ni pipeline automatizado — `H-008`).
- **Procedimiento manual vigente (entorno local):** `docker compose up -d --build`, `npx prisma migrate deploy` y `npm --prefix backend run seed:data`.

---

## 4.8. Seguridad y Protección de la Información

### 4.8.1. Autenticación y Gestión de Sesiones

- **Hash de contraseñas:** `Argon2id` vía `Argon2PasswordHasherAdapter`.
- **Tokens JWT:** token de acceso (`15m`) y token de refresco (`7d`) firmados con secretos independientes (`JWT_SECRET`, `JWT_REFRESH_SECRET`). Validación mediante `JwtAuthGuard` y `RolesGuard`.
- **Autenticación federada y recuperación:** inicio de sesión con Google Identity Services verificado en backend (`GoogleTokenVerifierAdapter`). La recuperación de contraseña en 3 pasos está restringida exclusivamente a cuentas nativas.

### 4.8.2. Protección de Credenciales, Datos y Cabeceras

- **Gestión de secretos:** `.env` excluidos en `.gitignore` y `.dockerignore`; `SEG-06` confirmó `0` archivos `.env`, `0` credenciales privadas y ausencia de `localhost:3000` en las imágenes Docker de producción.
- **Cifrado y redacción:** clave de retiro Shalom cifrada con AES (`DATA_ENCRYPTION_KEY`); auditoría con redacción automática de `password`, `passwordHash`, `token` y `secret`.
- **Cabeceras de seguridad:** `helmet` en NestJS y cabeceras base en Nginx (`EV-012`), pendientes `HSTS` y `CSP` sobre HTTPS productivo.

### 4.8.3. Matriz de Control de Acceso y Gestión de Roles

| Funcionalidad | Sin sesión | Cliente | Administrador | Resultado comprobado |
|---|---|---|---|---|
| Consultar catálogo público (`/api/v1/products`) | Permitido (`200`) | Permitido (`200`) | Permitido (`200`) | Verificado (`PF-04`) |
| Gestionar productos / categorías (`/api/v1/admin/*`) | Denegado (`401`) | Denegado (`403`) | Permitido (`200`) | Verificado (`SEG-01`, `PF-03`, `PF-18`) |
| Consultar pedido propio (`/api/v1/orders/me`) | Denegado (`401`) | Permitido (`200`) | No aplica (rol usuario) | Verificado (`PF-15`) |
| Consultar pedido ajeno (`/api/v1/orders/:id`) | Denegado (`401`) | Denegado (`403`) | Permitido vía `/admin/orders` | Verificado (`SEG-03`) |
| Gestionar inventario y auditorías | Denegado (`401`) | Denegado (`403`) | Permitido (`200`) | Verificado (`PF-18`) |
| Gestionar usuarios y roles (`/api/v1/admin/users`) | Denegado (`401`) | Denegado (`403`) | Permitido (`200`) | Verificado (`PF-03`) |

### 4.8.4. Aislamiento de Información Multi-tenant

- **Estado real:** **No implementado** (`H-001`).
- La inspección completa de `backend/prisma/schema.prisma` (`43` modelos) y `backend/src/` confirmó `0` columnas `tenant_id` o `store_id` y operación de registro único en `configuracion_tienda` (`id = 1`). No se ejecutó prueba ficticia de aislamiento multi-tenant.

### 4.8.5. Respaldo y Recuperación de Datos

- **Automatización en producción:** **No implementado** (sin cron de backup automatizado, almacenamiento offsite cifrado ni objetivos RPO/RTO definidos — `H-009`).
- **Prueba real de respaldo y restauración controlada (2026-12-05):** ejecutada sobre base de datos desechable `datacomp_restore_test` dentro de `datacomp-postgres` (eliminada al finalizar):
  - Respaldo lógico (`pg_dump -U postgres -d datacomp_db`): **305 ms**.
  - Restauración completa (`psql -v ON_ERROR_STOP=1`): **1,324 ms (1.32 s)** sin errores.
  - Integridad verificada: `productos = 450`, `pedidos = 5`, `usuarios = 5`, `auditorias = 52`.

### 4.8.6. Registro y Auditoría de Eventos

- **Mecanismo implementado:** interceptor global `AuditContextInterceptor` (`AsyncLocalStorage`) + extensión `PrismaService.$extends` sobre operaciones `INSERT`/`UPDATE`/`DELETE` (excepto `Audit`), complementado por `DomainAuditListener` y `AuditedCommandBus`.
- **Datos capturados y acceso:** actor (`usuario_id` o `_actor`), fecha/hora, tabla, `entidad_id`, acción y JSON `anterior`/`nuevo` sanitizado; consulta restringida a administradores (`GET /api/v1/admin/audits`, visor JSON Diff en `AdminAuditSection.tsx`).

---

## Registro Maestro de Hallazgos

| ID | Apartado | Prioridad | Hallazgo | Evidencia | Estado | Acción sugerida |
|---|---|---|---|---|---|---|
| H-001 | 4.8.4 / 4.5.5 | **Alta** | El enfoque SaaS multi-tenant del informe base no está implementado (`0` columnas `tenant_id` en esquema) | `backend/prisma/schema.prisma` | Abierto | Definir si el alcance final será single-tenant (actualizar informe) o incorporar `tenant_id` + RLS |
| H-003 | 4.4.2 | **Alta** | Ausencia de regiones `aria-live` (`0`), falta de `<h1>` en Home, sin estilos `focus-visible:` personalizados, botones icon-only/inputs sin etiqueta accesible y falta de validación completa por teclado/lector de pantalla | EV-001, EV-004, EV-006 | Abierto | Añadir `<h1>` en Home, `aria-live="polite"`, `aria-label` en botones/inputs, `focus-visible` consistente y pruebas con NVDA/teclado |
| H-006 | 4.6.3 | **Alta** | `npm audit` reporta 12 vulnerabilidades en backend (`6 high`, `1 critical`) y 5 en frontend (`4 high`) | Salida `npm audit` | Abierto | Evaluar actualización controlada de dependencias (`npm audit fix`) y validar regresión |
| H-007 | 4.7.3 / 4.7.4 | **Alta** | Sin despliegue cloud productivo verificado (Vercel/Render/Supabase) ni dominio/HTTPS público ni cabeceras `HSTS`/`CSP` | EV-010, EV-012 | Abierto | Publicar contenedores en entorno cloud con dominio, TLS y cabeceras `HSTS`/`CSP` |
| H-009 | 4.8.5 | **Alta** | No existe respaldo automático programado ni política RPO/RTO definida en producción | Inspección infra/backend | Abierto | Programar `pg_dump` diario cifrado en almacenamiento externo o usar backups gestionados |
| H-002 | 4.5.3 | **Media** | El módulo de "Ayuda social" (equipos reacondicionados) mencionado en el informe base no está implementado | Búsqueda en `backend/src` y `frontend/src` (`0` resultados) | Abierto | Actualizar alcance del informe o planificar desarrollo posterior |
| H-004 | 4.4.2 | **Media** | Contraste insuficiente en texto normal blanco sobre `#FF3B1E` (`3.56:1`) y texto `#94A3B8` sobre blanco (`2.56:1`) | EV-006 | Abierto | Oscurecer el rojo en botones pequeños (`#D92D14` o superior) y usar `#64748B`/`#475569` en textos secundarios |
| H-005 | 4.6.3 | **Media** | El webhook `POST /api/v1/webhooks/stripe` devuelve `HTTP 500` en lugar de `400 Bad Request` ante firma inválida | EV-015 | Abierto | Capturar `StripeSignatureVerificationError` y responder `400 Bad Request` |
| H-008 | 4.7.6 | **Media** | No existe pipeline CI/CD automatizado (`.github/workflows` inexistente) | Inspección raíz del repo | Abierto | Crear workflow CI para `lint`, `test`, `build` y validación Prisma |
| H-011 | 4.6.2 | **Media** | No existen pruebas E2E automatizadas en backend (`supertest`) | `backend/package.json` | Abierto | Incorporar suite E2E para checkout, webhooks y control de roles |
| H-010 | 4.4.2 | **Baja** | La ruta directa `/libro-de-reclamaciones` redirige a Home porque `ShopContext` utiliza `/reclamos` | EV-003 | Abierto | Agregar alias `/libro-de-reclamaciones` → vista `claims` en `ShopContext` |
| H-012 | 4.5.2 | **Baja** | Persistencia acoplada directamente a `PrismaService` en módulos CRUD (arquitectura hexagonal parcial/híbrida) | `backend/src/modules/*` | Abierto | Documentar el enfoque hexagonal híbrido o abstraer repositorios si se prevé cambio de ORM |

---

## Balance Técnico Final del Capítulo IV

El sistema **DataComp** presenta una base arquitectónica y funcional sólida en su operación monolítica modular: cuenta con 43 tablas sincronizadas al 100 % con Prisma (`0001_baseline`), 19 patrones GoF explícitos verificados en código más el ciclo de vida singleton gestionado por NestJS, contenerización completa en 3 imágenes Docker limpias de secretos, pruebas unitarias aprobadas en frontend (`12/12` en Vitest) y controles de acceso efectivos por roles (`401`/`403`).

No obstante, la auditoría técnica determina que el sistema **no puede declararse completamente validado para producción en la nube** mientras persistan brechas objetivas: los flujos de pago y webhook Stripe (`PF-09`, `PF-10`, `PF-11`) permanecen bloqueados sin secreto real de Stripe CLI; el endpoint de webhook devuelve `HTTP 500` ante firmas inválidas (`H-005`); la evaluación de accesibilidad muestra hallazgos críticos en regiones `aria-live`, etiquetas y contraste (`H-003`, `H-004`) además de ausencia de pruebas con lector de pantalla; y aún no se ha ejecutado el despliegue cloud con HTTPS, CI/CD, backups automatizados ni soporte multi-tenant (`H-001`, `H-007`, `H-008`, `H-009`).
