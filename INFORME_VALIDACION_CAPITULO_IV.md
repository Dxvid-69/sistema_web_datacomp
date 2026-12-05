# Informe de Validación y Auditoría Técnica — Capítulo IV (DataComp)

**Documento auditado:** `CAPITULO_IV_DESARROLLO_SISTEMA_DATACOMP_FINAL.md`  
**Fecha de validación:** 2026-12-05  
**Rama / Commit base verificado:** `main` · `785e048eeb3cf58acb16684003566788f5e50c1d` (`0` archivos rastreados modificados)  
**Estado global de validación:** **Validado parcialmente en entorno local contenerizado (NO declarado completamente validado para producción cloud)**

---

## 1. Resumen de Correcciones Aplicadas respecto a `CAPITULO_IV_DESARROLLO_SISTEMA_DATACOMP_CORREGIDO.md`

1. **Clasificación exacta del catálogo GoF (5 / 7 / 11):** se precisó que el catálogo clásico Gang of Four consta de **23 patrones** (5 creacionales, 7 estructurales y 11 de comportamiento), diferenciando **19 patrones explícitos en código**, **1 mecanismo equivalente gestionado por el contenedor IoC de NestJS (`Singleton`)** y **3 patrones no implementados** (`Flyweight` estructural; `Interpreter` y `Mediator` de comportamiento).
2. **Contraste de rutas reales y diagramas GoF / Arquitectura Hexagonal:**
   - Se corrigió la ruta real de `StripeWebhookProcessor` (`backend/src/modules/payments/application/webhooks/abstract-webhook.processor.ts`) y de `SystemClockAdapter` (`backend/src/infrastructure/time/system-clock.adapter.ts`).
   - Se ajustó el diagrama de Arquitectura Hexagonal (`4.5.2`) y el diagrama `Abstract Factory` (`4.5.6`) para reflejar las dependencias y firmas reales (`CheckoutService` no invoca directamente `ReceiptIssuerFactory`, sino `PaymentsService` → `DomainEventBus` → `BillingOrderListener` → `BillingService`; `PaymentProviderFactory` usa `providerCode`, `createChargeIntent`, `verifyAndParse` y `createRefund`).
   - Se precisó el nivel real de **Composite** (definido en `sellable-item.composite.ts`, sin integración aún en `CatalogService` ni UI), **Memento** (en memoria dentro de `SettingsService`, no persistente), **Observer** (`DomainEventBus` en memoria en proceso único) y **Singleton** (ciclo de vida IoC NestJS).
3. **Diferenciación de dependencias Frontend (compilación vs. ejecución):** en `4.5.1` y en el inventario inicial se separaron los paquetes de ejecución en navegador (`react`, `react-dom`, `@tanstack/react-query`, `axios`, `lucide-react`, `motion`, `canvas-confetti`) de las herramientas de compilación/pruebas (`vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `tailwindcss`, `autoprefixer`, `esbuild`, `typescript`, `vitest`).
4. **Accesibilidad (criterios seleccionados WCAG 2.1 niveles A y AA):** se indicó explícitamente el nivel (`A` o `AA`) de cada criterio en la matriz `4.4.2`, manteniendo el resultado exacto (**3 aprobados, 5 parciales, 1 fallido, 1 bloqueado**) y la no declaración de conformidad total.
5. **Pruebas funcionales (`4.6.1`) y consolidado (`4.6.6`):** se mantuvo la separación metodológica entre **8 pruebas HTTP en vivo**, **1 consulta BD** (`PF-14` → `EV-014`), **1 prueba unitaria Vitest** (`PF-16` → `EV-013`), **5 no ejecutadas** (`PF-06`, `PF-08`, `PF-12`, `PF-13`, `PF-17`) y **3 bloqueadas** (`PF-09`, `PF-10`, `PF-11`), con totales idénticos en ambas secciones (`18` casos: `10` aprobados, `5` no ejecutados, `3` bloqueados, `0` fallidos).
6. **Mejora del Registro Maestro de Hallazgos (`H-001`..`H-012`) y Balance Técnico Final:** se ordenaron y clasificaron por prioridad (**5 Alta**, **5 Media**, **2 Baja**) y se añadió el Balance Técnico Final del Capítulo IV.
7. **Auditoría y ampliación del directorio `evidencias/`:** se actualizó `evidencias/INDICE_EVIDENCIAS.md` con las columnas exigidas (*Código, Nombre, Tipo, Apartado, Procedimiento, Resultado, Ruta exacta*) e incorporando `EV-013` (Vitest), `EV-014` (consulta PostgreSQL `PF-14`) y `EV-015` (verificación `SEG-05`).

---

## 2. Resumen de Pruebas Ejecutadas y Verificadas

| Categoría | Total | Aprobados | Parciales | Fallidos | No ejecutados | Bloqueados | Evidencias |
|---|---:|---:|---:|---:|---:|---:|---|
| Funcionales (`PF-01`..`PF-18`) | 18 | 10 *(8 HTTP + 1 BD + 1 Vitest)* | 0 | 0 | 5 | 3 | `EV-007`, `EV-013`, `EV-014`, terminal |
| Unitarias e Integración | 15 | 15 | 0 | 0 | 0 | 0 | `EV-013`, Docker local |
| Seguridad (`SEG-01`..`SEG-07`) | 7 | 5 | 0 | 2 | 0 | 0 | `EV-007`, `EV-015`, `npm audit` |
| Rendimiento (local Docker) | 6 | 6 | 0 | 0 | 0 | 0 | `EV-008`, `EV-009` |
| Accesibilidad (WCAG 2.1 A/AA) | 10 | 3 | 5 | 1 | 0 | 1 | `EV-001`..`EV-006` |

---

## 3. Hallazgos Pendientes Priorizados

- **Prioridad Alta:**
  - `H-001`: Arquitectura SaaS multi-tenant no implementada (`0` columnas `tenant_id`).
  - `H-003`: Brechas de accesibilidad (`0` regiones `aria-live`, falta de `<h1>` en Home, sin `focus-visible:` personalizado, inputs/icon-buttons sin etiqueta, sin prueba de teclado completo ni lector de pantalla).
  - `H-006`: Vulnerabilidades reportadas por `npm audit` (backend: 12; frontend: 5).
  - `H-007`: Sin despliegue cloud productivo activo ni dominio público / HTTPS / cabeceras `HSTS` y `CSP`.
  - `H-009`: Sin respaldos automáticos programados ni política formal RPO/RTO.
- **Prioridad Media:** `H-002` (módulo Ayuda social no implementado), `H-004` (contraste `#FF3B1E` y `#94A3B8`), `H-005` (`SEG-05` devuelve `HTTP 500` en vez de `400`), `H-008` (ausencia de CI/CD), `H-011` (sin suite E2E backend).
- **Prioridad Baja:** `H-010` (ruta `/libro-de-reclamaciones` vs `/reclamos`), `H-012` (acoplamiento directo a `PrismaService` en módulos CRUD).

---

## 4. Limitaciones y Aspectos No Declarados como Validados

Por rigor técnico y académico, **no se declara el sistema completamente validado** debido a las siguientes limitaciones comprobadas:
1. **Pruebas bloqueadas de pasarela Stripe (`PF-09`, `PF-10`, `PF-11`):** sin `STRIPE_WEBHOOK_SECRET` activo de Stripe CLI/Dashboard no fue posible ejecutar pagos aprobados, rechazados ni duplicados con firma criptográfica real.
2. **Accesibilidad sin evaluación integral:** no se evaluaron los 50 criterios completos de WCAG 2.1, no se probó operación total mediante teclado de todos los modales/drawers y no se ejecutaron pruebas con lector de pantalla (NVDA / JAWS).
3. **Ausencia de entorno cloud productivo:** todas las pruebas en vivo (`EV-001`..`EV-015`) se ejecutaron sobre Docker Compose local (`http://localhost`), por lo que el rendimiento multiusuario, TLS/HTTPS real y servicios gestionados (Vercel, Render, Supabase) permanecen sin verificación en producción.
4. **Cobertura de pruebas automatizadas en backend:** no existen pruebas E2E (`supertest`) ejecutadas en `backend/`.
