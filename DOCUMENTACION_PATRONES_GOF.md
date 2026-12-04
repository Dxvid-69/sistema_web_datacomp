# Documentación Técnica y Arquitectónica — Patrones de Diseño GoF en DataComp E-Commerce

> **Versión:** 3.0 (Documentación Descriptiva, Arquitectónica y Técnica Completa)  
> **Arquitectura Base:** Monolito Modular con Clean / Hexagonal Architecture en NestJS 11 + Prisma ORM + PostgreSQL 16 (Backend) y Feature-Sliced Design en React 19 + TypeScript + Vite (Frontend).

---

## 1. Visión Arquitectónica y Propósito General

En una plataforma de comercio electrónico real como **DataComp** (catálogo de hardware, control estricto de inventario transaccional, pasarelas de pago, logística bimodal *Retiro en Sede / Envío Shalom* y facturación electrónica SUNAT), escribir la lógica de negocio como procedimientos lineales en controladores o servicios monolíticos provoca:
- **Alto acoplamiento:** un cambio en pagos o logística rompe facturación, notificaciones o auditoría.
- **Condicionales frágiles (`if/else` anidados):** mezclar reglas de Boleta vs. Factura, Retiro vs. Shalom, o cupones vs. IGV en un mismo método dificulta probar y extender el sistema.
- **Duplicación de flujos críticos:** la verificación de webhooks, la trazabilidad de auditoría o la generación de documentos en distintos formatos terminan replicándose con inconsistencias.

La adopción sistemática de los **patrones de diseño Gang of Four (GoF)** sobre la arquitectura limpia de DataComp resuelve estos problemas alineando el código con los principios **SOLID**, **Ports & Adapters (Arquitectura Hexagonal)** y **Domain-Driven Design (DDD)**.

### 1.1 Mapa Global y Principios Cumplidos

| # | Categoría GoF | Patrón | Módulo / Capa | Archivo Principal | Principios de Arquitectura / SOLID |
|---|---|---|---|---|---|
| 1 | **Creacional** | **Singleton** | `infrastructure/database`, `shared/events` | `backend/src/infrastructure/database/prisma.service.ts` | Gestión centralizada de recursos, bajo consumo de memoria |
| 2 | **Creacional** | **Factory Method** | `billing` (Domain) | `backend/src/modules/billing/domain/factories/receipt-issuer.factory.ts` | **SRP** + **OCP** (abierto a nuevos comprobantes sin tocar `BillingService`) |
| 3 | **Creacional** | **Abstract Factory** | `payments` (Domain) | `backend/src/modules/payments/domain/factories/payment-provider.factory.ts` | **DIP** + **OCP** + Coherencia de familias de pasarela |
| 4 | **Creacional** | **Builder** | `catalog` (Domain) | `backend/src/modules/catalog/domain/builders/product-query.builder.ts` | **SRP** + Fluidez declarativa en consultas dinámicas |
| 5 | **Creacional** | **Prototype** | `catalog` (Domain) | `backend/src/modules/catalog/domain/prototypes/product.prototype.ts` | Reutilización segura sin mutar la plantilla original |
| 6 | **Estructural** | **Adapter** | `payments`, `inventory`, `auth` | `stripe-payment.adapter.ts`, `prisma-stock-reservation.adapter.ts`, `google-oauth-token-verifier.adapter.ts` | **Arquitectura Hexagonal (Ports & Adapters)** + **DIP** |
| 7 | **Estructural** | **Facade** | `orders` (Application) | `backend/src/modules/orders/application/services/checkout.service.ts` | **Ley de Demeter** + Orquestación transaccional unificada |
| 8 | **Estructural** | **Decorator** | `carts` (Domain) | `backend/src/modules/carts/domain/services/pricing.service.ts` | **SRP** + **OCP** (composición dinámica de reglas de precio) |
| 9 | **Estructural** | **Proxy** | `catalog` (Infrastructure) | `backend/src/modules/catalog/infrastructure/catalog-cache.proxy.ts` | **SRP** + **OCP** (caché transparente sin ensuciar el dominio) |
| 10 | **Estructural** | **Composite** | `catalog` (Domain) | `backend/src/modules/catalog/domain/composites/sellable-item.composite.ts` | **LSP** + Uniformidad recursiva (SKU simple vs. Combo PC) |
| 11 | **Estructural** | **Bridge** | `frontend` (`shared/lib`) | `frontend/src/shared/lib/comprobante-template.ts` | **SRP** + **OCP** + Desacoplamiento Abstracción / Formato |
| 12 | **Comportamiento** | **Strategy** | `orders` (Domain) | `backend/src/modules/orders/domain/strategies/delivery.strategy.ts` | **OCP** + **DIP** + **LSP** (modalidades intercambiables) |
| 13 | **Comportamiento** | **State** | `shipping` & `orders` (Domain) | `shipping-state-machine.ts`, `order-state-machine.ts` | **SRP** + Integridad de máquina de estados finitos |
| 14 | **Comportamiento** | **Observer** | `shared/events`, `audit`, `notifications` | `domain-event-bus.service.ts`, `domain-audit.listener.ts`, `domain-notification.listener.ts` | **DIP** + **Event-Driven Architecture** (cero acoplamiento entre módulos) |
| 15 | **Comportamiento** | **Chain of Responsibility** | `orders` (Domain) | `backend/src/modules/orders/domain/validators/checkout-validation.chain.ts` | **SRP** + **OCP** + Fail-fast en validaciones previas |
| 16 | **Comportamiento** | **Command** | `audit` & `billing` (Application) | `audited-command-bus.ts`, `void-receipt.command.ts` | **SRP** + Trazabilidad transversal garantizada |
| 17 | **Comportamiento** | **Template Method** | `payments` (Application) | `backend/src/modules/payments/application/webhooks/abstract-webhook.processor.ts` | **OCP** + **Inversión de Control** + Idempotencia uniforme |
| 18 | **Comportamiento** | **Memento** | `settings` (Domain) | `backend/src/modules/settings/domain/memento/store-settings.memento.ts` | Encapsulamiento + Seguridad ante cambios de configuración |
| 19 | **Comportamiento** | **Iterator** | `inventory` (Domain) | `backend/src/modules/inventory/domain/iterators/inventory-movement.iterator.ts` | **SRP** + Eficiencia de memoria constante $O(1)$ |
| 20 | **Comportamiento** | **Visitor** | `shared` (Domain) | `backend/src/shared/domain/visitors/business-analytics.visitor.ts` | **OCP** + Separación entre modelo de datos y reportes analíticos |

> **Patrones intencionalmente NO implementados (Sección 6 de la guía):**  
> - **Flyweight:** Con ~450 SKUs en catálogo, el caché `Proxy` en memoria cubre la latencia de lectura sin introducir complejidad innecesaria de estado intrínseco/extrínseco.  
> - **Interpreter:** El negocio no requiere un lenguaje DSL personalizado para cupones o búsquedas; el modelo relacional + `Decorator` resuelve todas las reglas actuales.  
> - **Mediator (explícito):** Se evita un mediador central monolítico combinando `Facade` (flujo síncrono de checkout) y `Observer` (`DomainEventBus` asíncrono).

---

## 2. Arquitectura Integrada de Patrones GoF

```mermaid
flowchart TB
    subgraph FE["Frontend (React 19 + Vite)"]
        UI["AdminComprobantesSection / Storefront"]
        BR["Bridge: ComprobanteDocument\n(HtmlA4 | PlainText | SunatXml UBL 2.1)"]
        UI --> BR
    end

    subgraph API["Backend NestJS 11 — Capas de Presentación y Aplicación"]
        CH["Facade: CheckoutService"]
        CO["Chain of Responsibility:\nCheckoutValidationChain (4 eslabones)"]
        ST["Strategy: DeliveryStrategyResolver\n(RETIRO | ENVIO)"]
        DC["Decorator: OrderPricingService\n(Base -> Coupon -> IGV -> Rounding)"]
        WH["Template Method:\nAbstractWebhookProcessor -> StripeWebhookProcessor"]
        AF["Abstract Factory:\nPaymentProviderRegistry -> StripePaymentProviderFactory"]
        BL["BillingService + Factory Method:\nReceiptIssuerFactory (BOLETA | FACTURA)"]
        CM["Command: AuditedCommandBus\n-> VoidReceiptCommand"]
        SH["ShippingService + State:\nShippingStateMachine"]
        OR["PaymentsService + State:\nOrderStateMachine"]
        CA["CatalogService + Proxy (TTL Cache)\n+ Builder (ProductQueryBuilder)\n+ Prototype + Composite"]
        SE["SettingsService + Memento:\nConfigHistoryCaretaker"]
        IN["InventoryService + Iterator:\nInventoryMovementIterator"]
        VI["Visitor:\nTaxDeclarationVisitor | InventoryValuationVisitor"]
    end

    subgraph BUS["Observer: DomainEventBus (@Global)"]
        EV["Eventos Tipados:\norder.created | order.paid | stock.low\nreceipt.issued | receipt.voided | shipping.status_changed"]
        AU["Concrete Observer:\nDomainAuditListener -> auditorias"]
        NO["Concrete Observer:\nDomainNotificationListener -> notificaciones"]
        EV --> AU
        EV --> NO
    end

    UI --> CH
    CH --> CO
    CH --> ST
    CH --> DC
    CH -.-> EV
    WH --> AF
    WH --> OR
    OR -.-> EV
    BL --> CM
    BL -.-> EV
    SH -.-> EV
    IN -.-> EV
```

---

## 3. Patrones Creacionales — Análisis Descriptivo y Técnico

### 3.1 Singleton (Contenedor IoC de NestJS)
- **¿Por qué y para qué se usa?**  
  El backend necesita recursos únicos compartidos durante todo el ciclo de vida del proceso Node.js: un único pool de conexiones a PostgreSQL (`PrismaService`), un único bus de eventos en memoria (`DomainEventBus`) y una única instancia de caché de catálogo (`CatalogCacheProxy`). Si cada módulo creara su propia instancia, se saturarían las conexiones de la base de datos y los eventos emitidos en un módulo no llegarían a los observadores de otro.
- **¿Qué aporta y cómo mejora el sistema?**  
  Elimina fugas de conexiones, reduce el consumo de memoria y garantiza consistencia global en eventos y caché.
- **Principios cumplidos:** Inyección de Dependencias controlada por el contenedor IoC de NestJS (evita variables globales acopladas y facilita el reemplazo por mocks en pruebas).
- **Ubicación:** `backend/src/infrastructure/database/prisma.service.ts`, `backend/src/shared/application/events/domain-event-bus.service.ts`, `backend/src/modules/catalog/infrastructure/catalog-cache.proxy.ts`.

---

### 3.2 Factory Method — Emisores de Comprobantes SUNAT
- **¿Por qué y para qué se usa?**  
  En Perú, emitir una **Boleta de Venta** y una **Factura Electrónica** implica reglas tributarias distintas (la Boleta admite DNI de 8 dígitos o CE/Pasaporte; la Factura exige obligatoriamente RUC de 11 dígitos y dirección fiscal). Si estas validaciones vivieran dentro de `BillingService.issueReceipt()`, el servicio crecería con condicionales cada vez que se agregue un nuevo documento SUNAT.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Aísla las reglas legales de cada comprobante en clases pequeñas y especializadas (`BoletaReceiptIssuer` y `FacturaReceiptIssuer`), haciendo que el servicio de facturación solo trabaje contra la interfaz `ReceiptIssuer`.
- **Principios cumplidos:** **SRP** (cada emisor valida un único tipo de comprobante) y **OCP** (agregar `NotaCreditoIssuer` no requiere modificar la lógica de emisión existente).
- **Ubicación:** `backend/src/modules/billing/domain/factories/receipt-issuer.factory.ts` → consumido por `BillingService.issueReceipt()`.

```mermaid
classDiagram
    class ReceiptIssuer {
        <<interface>>
        +readonly receiptType: "BOLETA" | "FACTURA"
        +validateCustomerDocument(documentType, documentNumber, taxAddress?) void
    }
    class BoletaReceiptIssuer {
        +receiptType = "BOLETA"
        +validateCustomerDocument(...)
    }
    class FacturaReceiptIssuer {
        +receiptType = "FACTURA"
        +validateCustomerDocument(...)
    }
    class ReceiptIssuerFactory {
        +create(receiptType: string) ReceiptIssuer
    }
    ReceiptIssuer <|.. BoletaReceiptIssuer
    ReceiptIssuer <|.. FacturaReceiptIssuer
    ReceiptIssuerFactory ..> ReceiptIssuer : creates
```

---

### 3.3 Abstract Factory — Familias de Pasarelas de Pago
- **¿Por qué y para qué se usa?**  
  Una pasarela de pagos nunca es una sola función: requiere un **cliente de cobro** (crear intents/sesiones), un **verificador criptográfico de webhooks** y un **cliente de cancelación/reembolso**. Si en el futuro DataComp incorpora Culqi, Niubiz o MercadoPago además de Stripe, mezclar por error el cobro de un proveedor con el verificador de webhooks de otro causaría fallos críticos de seguridad.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Garantiza que los tres colaboradores (`PaymentChargeClient`, `PaymentWebhookVerifier`, `PaymentRefundClient`) se creen siempre como una **familia coherente** registrada en `PaymentProviderRegistry`.
- **Principios cumplidos:** **DIP** (la capa de aplicación depende de abstracciones de pasarela, no del SDK concreto de Stripe) y **OCP** (sumar una pasarela es registrar una nueva fábrica).
- **Ubicación:** `backend/src/modules/payments/domain/factories/payment-provider.factory.ts` (`StripePaymentProviderFactory`, `PaymentProviderRegistry`).

---

### 3.4 Builder — Consultas Dinámicas de Catálogo
- **¿Por qué y para qué se usa?**  
  El listado público de productos soporta combinaciones arbitrarias de búsqueda por texto, categoría, marca, destacados, rango de precios (`minPrice`/`maxPrice`) y múltiples ordenamientos (`price_asc`, `price_desc`, `name_asc`, `newest`). Construir el objeto `where` y `orderBy` de Prisma directamente en `CatalogService` con múltiples `if` dispersos volvía el método difícil de leer y propenso a errores de tipado.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Permite construir consultas complejas paso a paso mediante una API fluida (`new ProductQueryBuilder().onlyActive().withSearch(...).withPriceRange(...).build()`), separando la lógica de filtrado de la ejecución en base de datos.
- **Principios cumplidos:** **SRP** y código auto-documentado.
- **Ubicación:** `backend/src/modules/catalog/domain/builders/product-query.builder.ts` → consumido por `CatalogService.listProducts()`.

---

### 3.5 Prototype — Clonación de Plantillas de Hardware
- **¿Por qué y para qué se usa?**  
  En tiendas de tecnología es muy frecuente publicar variantes de un mismo equipo (por ejemplo, una laptop con 16 GB RAM vs. 32 GB RAM o distinto SSD) que comparten marca, categoría, descripción, garantía y la mayoría de especificaciones técnicas. Capturar todo desde cero es lento y propenso a errores humanos.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  `ProductPrototype.clone(overrides)` realiza una **copia profunda** de la ficha técnica y sus especificaciones, aplica solo las diferencias (`specOverrides`, nuevo `sku`, nuevo `salePrice`) y reinicia el estado a `'BORRADOR'` para evitar publicaciones accidentales.
- **Principios cumplidos:** Encapsulamiento de clonación segura e inmutabilidad de la plantilla origen.
- **Ubicación:** `backend/src/modules/catalog/domain/prototypes/product.prototype.ts`.

---

## 4. Patrones Estructurales — Análisis Descriptivo y Técnico

### 4.1 Adapter — Puertos e Infraestructura Externa
- **¿Por qué y para qué se usa?**  
  El dominio de DataComp no debe depender directamente de detalles de terceros como el SDK de Stripe, las APIs de verificación JWKS de Google OAuth o las consultas SQL `FOR UPDATE` de PostgreSQL.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Traduce interfaces externas incompatibles a puertos propios del dominio (`PaymentGatewayPort`, `GoogleTokenVerifierPort`, `StockReservationPort`). Si mañana cambia la versión de Stripe o el mecanismo de reserva, solo se modifica el adaptador sin tocar la lógica de negocio.
- **Principios cumplidos:** **Arquitectura Hexagonal (Ports & Adapters)** y **DIP (Inversión de Dependencias)**.
- **Ubicación:** `stripe-payment.adapter.ts`, `prisma-stock-reservation.adapter.ts`, `google-oauth-token-verifier.adapter.ts`.

---

### 4.2 Facade — Orquestación de Checkout
- **¿Por qué y para qué se usa?**  
  Confirmar una compra involucra 7 pasos coordinados: validar carrito y datos, resolver la logística (`RETIRO` o `ENVIO`), calcular descuentos e IGV, bloquear stock `FOR UPDATE`, persistir pedido/envío/facturación/pago en transacción ACID, generar la intención de pago en Stripe y notificar el evento de dominio. Exponer esa complejidad al controlador o al frontend sería inviable.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  `CheckoutService.createCheckout()` ofrece una **fachada única y limpia** que coordina la Chain of Responsibility, Strategy, Decorator, Prisma Transaction y EventBus, garantizando atomicidad ante fallos.
- **Principios cumplidos:** **Ley de Demeter** (principio de mínimo conocimiento) y **Cohesión de Caso de Uso**.
- **Ubicación:** `backend/src/modules/orders/application/services/checkout.service.ts`.

---

### 4.3 Decorator — Pipeline Componible de Pricing
- **¿Por qué y para qué se usa?**  
  El cálculo del total de un carrito o pedido suma varios modificadores independientes: subtotal base de ítems, aplicación condicional de cupones (porcentaje o monto fijo con tope), desglose tributario de IGV incluido (18% en Perú) y redondeo a 2 decimales. Mezclar todo en una sola fórmula dificulta activar, desactivar o auditar cada regla por separado.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Cada regla envuelve a la anterior (`CurrencyRoundingDecorator → IgvBreakdownDecorator → CouponDiscountDecorator → BaseSubtotalCalculator`), permitiendo componer o extender reglas (como un futuro descuento por volumen o envío tarifado) sin reescribir las existentes.
- **Principios cumplidos:** **SRP** y **OCP (Abierto/Cerrado)**.
- **Ubicación:** `backend/src/modules/carts/domain/services/pricing.service.ts` → usado por `CartsService` y `CheckoutService`.

---

### 4.4 Proxy — Caché Transparente con TTL e Invalidación
- **¿Por qué y para qué se usa?**  
  Las consultas de categorías, marcas y catálogo de productos son las más frecuentes en el storefront y cambian con poca frecuencia frente a las lecturas. Consultar PostgreSQL en cada navegación de página añade latencia innecesaria.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  `CatalogCacheProxy` intercepta las lecturas de `CatalogService` con un caché en memoria controlado por TTL (60s para categorías/marcas, 30s para productos) e invalidación automática por prefijo cada vez que el administrador crea, edita o elimina un producto.
- **Principios cumplidos:** **SRP** (la lógica de caché no contamina las consultas de negocio) y **Optimización de Rendimiento** transparente para el cliente.
- **Ubicación:** `backend/src/modules/catalog/infrastructure/catalog-cache.proxy.ts`.

---

### 4.5 Composite — Combos y Kits de Hardware
- **¿Por qué y para qué se usa?**  
  En hardware PC Gamer es común vender tanto componentes sueltos (un procesador o una GPU) como combos armados (PC completa o kit CPU + Placa + RAM). El sistema necesita calcular precio, peso de envío y stock disponible de la misma forma para ambos.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Mediante la interfaz común `SellableItem`, `SingleProductItem` (hoja) y `ProductBundleComposite` (compuesto) responden uniformemente a `getPrice()`, `getAvailableStock()` (calculando automáticamente el cuello de botella del componente con menor stock), `getTotalWeightKg()` y `flattenComponents()`.
- **Principios cumplidos:** **LSP (Sustitución de Liskov)** y eliminación de condicionales `isBundle`.
- **Ubicación:** `backend/src/modules/catalog/domain/composites/sellable-item.composite.ts`.

---

### 4.6 Bridge — Renderizado Multi-Formato de Comprobantes (Frontend)
- **¿Por qué y para qué se usa?**  
  Un comprobante electrónico (`Boleta` o `Factura`) contiene exactamente los mismos datos fiscales, pero debe poder representarse en formatos completamente distintos: **HTML A4 imprimible** con el branding rojo de DataComp, **Texto Plano** para tickets/resúmenes o **XML UBL 2.1** para estándar SUNAT.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Separa la abstracción (`ComprobanteDocument`) de su implementación de salida (`DocumentRenderer<Comprobante>`), permitiendo añadir nuevos formatos (por ejemplo CSV o PDF binario) sin tocar la definición del documento ni duplicar cálculos de totales o IGV.
- **Principios cumplidos:** **SRP**, **OCP** y **Composición sobre Herencia**.
- **Ubicación:** `frontend/src/shared/lib/comprobante-template.ts` + pruebas unitarias en `frontend/src/shared/lib/comprobante-template.test.ts`.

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
    class HtmlA4ComprobanteRenderer
    class PlainTextComprobanteRenderer
    class SunatXmlComprobanteRenderer
    BusinessDocument <|-- ComprobanteDocument
    BusinessDocument o--> DocumentRenderer : bridge
    DocumentRenderer <|.. HtmlA4ComprobanteRenderer
    DocumentRenderer <|.. PlainTextComprobanteRenderer
    DocumentRenderer <|.. SunatXmlComprobanteRenderer
```

---

## 5. Patrones de Comportamiento — Análisis Descriptivo y Técnico

### 5.1 Strategy — Modalidades de Entrega
- **¿Por qué y para qué se usa?**  
  DataComp opera bajo dos modalidades de entrega con reglas y validaciones incompatibles entre sí: **Retiro en Sede DataComp (`RETIRO`)** y **Envío Nacional vía Agencia Shalom (`ENVIO`)**.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Cada modalidad vive en su propia estrategia (`PickupDeliveryStrategy` y `ShalomDeliveryStrategy`), seleccionadas dinámicamente por `DeliveryStrategyResolver`. `CheckoutService` no contiene lógica específica de agencias ni sedes; solo solicita la resolución estratégica.
- **Principios cumplidos:** **OCP** (añadir courier propio o delivery express en Lima solo agrega una estrategia nueva) y **LSP**.
- **Ubicación:** `backend/src/modules/orders/domain/strategies/delivery.strategy.ts`.

---

### 5.2 State — Máquinas de Estado de Envíos y Pedidos
- **¿Por qué y para qué se usa?**  
  Tanto los pedidos (`PENDIENTE → CONFIRMADO → COMPLETADO / CANCELADO`) como los envíos siguen ciclos de vida estrictos que además **dependen de la modalidad**:
  - En **`RETIRO`**, un pedido pasa de `PENDIENTE → PREPARANDO → LISTO_DESPACHO (Listo para retiro) → ENTREGADO`, y **nunca** debe pasar por `ENTREGADO_A_SHALOM`.
  - En **`ENVIO`**, pasa de `PENDIENTE → PREPARANDO → LISTO_DESPACHO → ENTREGADO_A_SHALOM → ENTREGADO`, exigiendo además número de orden y código Shalom al entregar a la agencia.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Reemplaza matrices de `if/switch` frágiles por objetos de estado autónomos (`ShippingStateMachine` y `OrderStateMachine`) que impiden saltos inválidos (como entregar un pedido cancelado o enviar a Shalom un retiro en tienda), reflejándose tanto en el panel administrativo como en el seguimiento del cliente.
- **Principios cumplidos:** **SRP** y **Integridad de Dominio (Fail-Safe Transitions)**.
- **Ubicación:** `backend/src/modules/shipping/domain/states/shipping-state-machine.ts`, `backend/src/modules/orders/domain/states/order-state-machine.ts`.

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE
    PENDIENTE --> PREPARANDO
    PENDIENTE --> CANCELADO
    PREPARANDO --> LISTO_DESPACHO
    PREPARANDO --> CANCELADO
    LISTO_DESPACHO --> ENTREGADO_A_SHALOM : Solo ENVIO (requiere orden + código Shalom)
    LISTO_DESPACHO --> ENTREGADO : Solo RETIRO en sede
    LISTO_DESPACHO --> CANCELADO
    ENTREGADO_A_SHALOM --> ENTREGADO : Solo ENVIO
    ENTREGADO --> [*]
    CANCELADO --> [*]
```

---

### 5.3 Observer — Bus de Eventos de Dominio Tipado
- **¿Por qué y para qué se usa?**  
  Cuando ocurre un hecho de negocio relevante (se crea un pedido, se confirma un pago, baja el stock mínimo, se emite un comprobante o cambia el estado de un envío), múltiples subsistemas deben reaccionar: **Auditoría** debe registrar trazabilidad y **Notificaciones** debe avisar al cliente o al administrador. Si `Orders`, `Payments` o `Inventory` llamaran directamente a `AuditService` y `NotificationsService`, se generaría un acoplamiento circular masivo.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  `DomainEventBus` actúa como *Subject* global tipado: los módulos emisores solo publican hechos (`order.created`, `order.paid`, `stock.low`, `receipt.issued`, `receipt.voided`, `shipping.status_changed`) y los observadores (`DomainAuditListener`, `DomainNotificationListener`) reaccionan de forma asíncrona y aislada (si falla una notificación, la transacción principal nunca se cae).
- **Principios cumplidos:** **DIP**, **Desacoplamiento Modular** y **Arquitectura Orientada a Eventos**.
- **Ubicación:** `backend/src/shared/application/events/domain-event-bus.service.ts`, `domain-audit.listener.ts`, `domain-notification.listener.ts`.

---

### 5.4 Chain of Responsibility — Pipeline de Validación de Checkout
- **¿Por qué y para qué se usa?**  
  Antes de abrir una transacción SQL con bloqueos `FOR UPDATE` en inventario, se deben verificar varias precondiciones independientes: carrito activo con ítems, parámetros de entrega (`pickupLocationId` vs. `shalomAgencyId`), reglas SUNAT (DNI/RUC/dirección fiscal) y stock suficiente.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Encadena 4 validadores independientes (`CartActiveValidationHandler → DeliveryParamsValidationHandler → BillingRulesValidationHandler → StockAvailabilityValidationHandler`). Si el primer eslabón falla (*fail-fast*), detiene el proceso inmediatamente sin ejecutar consultas innecesarias.
- **Principios cumplidos:** **SRP** (cada eslabón tiene una única razón de cambio) y **OCP**.
- **Ubicación:** `backend/src/modules/orders/domain/validators/checkout-validation.chain.ts`.

---

### 5.5 Command — Operaciones Administrativas Auditables
- **¿Por qué y para qué se usa?**  
  Acciones críticas de administración —como anular un comprobante electrónico (`VoidReceiptCommand`)— requieren obligatoriamente registrar en `auditorias` el estado exacto **antes (`before`)** y **después (`after`)** de la operación, junto con el usuario responsable. Dejar esa captura a criterio manual de cada método provoca olvidos o registros incompletos.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  `AuditedCommandBus` estandariza la ejecución: captura `before`, ejecuta el comando transaccional, extrae `after` y persiste la auditoría automáticamente en un único flujo uniforme.
- **Principios cumplidos:** **SRP** y separación de preocupaciones transversales (*Cross-Cutting Concerns*).
- **Ubicación:** `backend/src/modules/audit/application/commands/audited-command-bus.ts`, `backend/src/modules/billing/application/commands/void-receipt.command.ts`.

---

### 5.6 Template Method — Procesamiento Idempotente de Webhooks
- **¿Por qué y para qué se usa?**  
  Los webhooks de pasarelas de pago pueden llegar duplicados, desordenados o con firmas inválidas. Todo procesador de webhooks debe seguir exactamente el mismo protocolo de seguridad: verificar firma criptográfica, extraer ID de evento, comprobar idempotencia en `pago_eventos`, despachar la lógica de negocio y marcar como procesado (o registrar el error).
- **¿Qué aporta y cómo mejora el proceso/código?**  
  `AbstractWebhookProcessor.process()` fija el algoritmo invariante de 5 pasos y delega únicamente los detalles específicos del proveedor a la subclase concreta (`StripeWebhookProcessor`), eliminando duplicación y garantizando idempotencia en cualquier pasarela futura.
- **Principios cumplidos:** **OCP** e **Inversión de Control ("Hollywood Principle")**.
- **Ubicación:** `backend/src/modules/payments/application/webhooks/abstract-webhook.processor.ts`.

---

### 5.7 Memento — Snapshots y Rollback de Configuración de Tienda
- **¿Por qué y para qué se usa?**  
  La tabla `configuracion_tienda` almacena datos críticos (RUC emisor, razón social, porcentaje de IGV, estado de la tienda). Un cambio erróneo en estos parámetros afecta inmediatamente a la facturación y al cálculo de impuestos.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Antes de cada actualización en `SettingsService.updateSettings()`, `ConfigHistoryCaretaker` guarda un `StoreSettingsMemento` inmutable (`Object.freeze`). Si el administrador detecta un error, `restoreLastSnapshot()` permite revertir la configuración al instante sin depender de restauraciones manuales en base de datos.
- **Principios cumplidos:** **Encapsulamiento de Estado** y **Resiliencia Operativa**.
- **Ubicación:** `backend/src/modules/settings/domain/memento/store-settings.memento.ts` → integrado en `SettingsService`.

---

### 5.8 Iterator — Recorrido de Kardex con Memoria Constante $O(1)$
- **¿Por qué y para qué se usa?**  
  La tabla de movimientos de inventario (`movimientos_inventario` / Kardex) crece de manera continua con cada venta, reserva o ajuste. Cargar miles o cientos de miles de registros en un solo array con `findMany()` degradaría la memoria RAM del contenedor Node.js y el rendimiento de PostgreSQL (`OFFSET`).
- **¿Qué aporta y cómo mejora el proceso/código?**  
  `InventoryMovementIterator.iterateMovements()` utiliza un generador asíncrono (`AsyncGenerator`) con paginación por cursor (`cursor: { id }`), entregando lotes controlados con uso de memoria constante $O(1)$ para auditorías o exportaciones masivas.
- **Principios cumplidos:** **SRP** y **Eficiencia Algorítmica / Escalabilidad**.
- **Ubicación:** `backend/src/modules/inventory/domain/iterators/inventory-movement.iterator.ts`.

---

### 5.9 Visitor — Analítica Tributaria y Valorización de Almacén
- **¿Por qué y para qué se usa?**  
  Sobre las mismas estructuras de pedidos e inventario se necesitan distintos cálculos de negocio (consolidado tributario de Boletas/Facturas e IGV para SUNAT, o valorización monetaria del almacén y detección de stock crítico). Añadir métodos de reporte directamente en las entidades las sobrecargaría con responsabilidades contables.
- **¿Qué aporta y cómo mejora el proceso/código?**  
  Desacopla los algoritmos analíticos (`TaxDeclarationVisitor`, `InventoryValuationVisitor`) de las entidades visitables (`OrderAnalyticsElement`, `InventoryAnalyticsElement`). Crear un nuevo reporte financiero consiste en agregar un nuevo `Visitor` sin modificar las entidades base.
- **Principios cumplidos:** **SRP** y **OCP**.
- **Ubicación:** `backend/src/shared/domain/visitors/business-analytics.visitor.ts`.

---

## 6. Secuencia End-to-End: Checkout → Pago → Auditoría y Notificaciones

```mermaid
sequenceDiagram
    actor C as Cliente
    participant CS as CheckoutService (Facade)
    participant CH as CheckoutValidationChain (CoR)
    participant ST as DeliveryStrategyResolver (Strategy)
    participant PR as OrderPricingService (Decorator)
    participant DB as PostgreSQL (Prisma)
    participant BUS as DomainEventBus (Observer)
    participant NL as DomainNotificationListener
    participant WH as StripeWebhookProcessor (Template Method)
    participant AF as PaymentProviderRegistry (Abstract Factory)
    participant PS as PaymentsService + OrderStateMachine (State)
    participant AL as DomainAuditListener

    C->>CS: POST /api/v1/checkout
    CS->>CH: validate({ dto, cart })
    CH-->>CS: OK (Cart + Delivery + Billing + Stock)
    CS->>ST: resolve(deliveryMethod)
    ST-->>CS: DeliveryResolution
    CS->>PR: calculatePricing(items, coupon, taxRate)
    PR-->>CS: PricingSummary
    CS->>DB: Transacción ACID (Order + Shipping + Payment + Reserve Stock)
    CS->>BUS: publish("order.created")
    BUS-->>NL: Notificación interna al cliente
    CS-->>C: { orderId, clientSecret }

    Note over WH,PS: Confirmación asíncrona de pago Stripe
    WH->>AF: getFactory("stripe").createWebhookVerifier()
    AF-->>WH: Stripe.Event verificado
    WH->>DB: Verificar idempotencia (pago_eventos)
    WH->>PS: reconcilePayment(pi.id, amount)
    PS->>PS: OrderStateMachine.assertCanTransition(PENDIENTE -> CONFIRMADO)
    PS->>DB: Transacción ACID (PAGADO + CONFIRMADO + Consume Stock)
    PS->>BUS: publish("order.paid")
    BUS-->>AL: Auditoría automática (pedidos/PAGO_CONFIRMADO)
    BUS-->>NL: Notificación interna de pago confirmado
    WH->>DB: Marcar pago_eventos.processed = true
```

---

## 7. Guía Rápida de Extensibilidad

| Escenario Futuro | Patrón a Extender | Pasos Exactos |
|---|---|---|
| Agregar pasarela **Culqi** o **Niubiz** | Abstract Factory + Template Method | 1) Crear `CulqiPaymentProviderFactory implements PaymentProviderFactory` y registrarla en `PaymentProviderRegistry`. 2) Crear `CulqiWebhookProcessor extends AbstractWebhookProcessor`. |
| Agregar **Nota de Crédito** SUNAT | Factory Method | Crear `CreditNoteReceiptIssuer implements ReceiptIssuer` y registrarlo en `ReceiptIssuerFactory`. |
| Agregar **Delivery Express Lima** | Strategy | Crear `ExpressDeliveryStrategy implements DeliveryStrategy` e inyectarlo en `DeliveryStrategyResolver`. |
| Agregar nueva validación en Checkout (ej. antifraude) | Chain of Responsibility | Crear `FraudCheckHandler extends CheckoutValidationHandler` e insertarlo en `CheckoutValidationChain`. |
| Agregar promoción **2×1 o descuento por volumen** | Decorator | Crear `VolumeDiscountDecorator extends PricingDecorator` y encadenarlo en `OrderPricingService`. |
| Exportar comprobante en **CSV o PDF binario** | Bridge | Crear `CsvComprobanteRenderer implements DocumentRenderer<Comprobante>` y pasarlo a `new ComprobanteDocument(comp, renderer)`. |
| Auditar una nueva acción crítica admin | Command | Implementar `AuditableCommand<T>` y ejecutarla mediante `AuditedCommandBus.execute(cmd)`. |
| Enviar correos reales por **Amazon SES** | Observer | Crear `EmailNotificationListener` suscrito a `order.paid` y `shipping.status_changed` en `DomainEventBus`. |
