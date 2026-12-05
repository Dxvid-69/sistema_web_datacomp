# Guía Arquitectónica de Patrones de Diseño GoF aplicada a DataComp E-Commerce

> [!NOTE]
> Este documento se basa en el análisis directo del código fuente actual de **DataComp E-Commerce** (`backend/` en NestJS + Prisma + PostgreSQL 16 con arquitectura hexagonal, y `frontend/` en React 19 + TypeScript + TanStack Query + Vite con arquitectura Feature-Sliced Design).

---

## 1. Análisis Previo del Sistema Actual

Antes de aplicar patrones de diseño (*Gang of Four — GoF*), es fundamental mapear qué ya existe en el sistema y qué puntos de crecimiento o rigidez se presentan de cara a producción.

### 1.1 Mapa Arquitectónico Actual

```mermaid
flowchart TB
    subgraph FE["Frontend (React 19 + FSD + TanStack Query)"]
        UI["Tienda Online + Panel Admin (28 módulos)"]
        CTX["ShopContext (Estado global + Cola Carrito)"]
        TPL["comprobante-template.ts (Generador A4)"]
        HTTP["createHttpClient (public / customer / admin)"]
        INT["Interceptors (Auth + RefreshCoordinator + ErrorMapper)"]
        UI --> CTX
        UI --> TPL
        UI --> HTTP
        CTX --> HTTP
        HTTP --> INT
    end

    subgraph BE["Backend (NestJS Hexagonal + Prisma ORM)"]
        PIPE["Guards (JWT, Roles) + Pipes + LoggingInterceptor + GlobalExceptionFilter"]
        MOD_CAT["Catalog / Inventory / Purchases / Suppliers"]
        MOD_ORD["Carts / PricingService / CheckoutService / Orders"]
        MOD_PAY["Payments / StripePaymentAdapter / Webhooks"]
        MOD_LOG["Shipping / ShippingTransitionPolicy / Billing"]
        MOD_SYS["Auth / Users / Customers / Notifications / Audit / Settings"]
        PRISMA["PrismaService (Unit of Work / PostgreSQL 16)"]

        PIPE --> MOD_CAT
        PIPE --> MOD_ORD
        PIPE --> MOD_PAY
        PIPE --> MOD_LOG
        PIPE --> MOD_SYS
        MOD_CAT --> PRISMA
        MOD_ORD --> PRISMA
        MOD_PAY --> PRISMA
        MOD_LOG --> PRISMA
        MOD_SYS --> PRISMA
    end

    INT -->|REST API /api/v1| PIPE
```

### 1.2 Diagnóstico: Qué Patrones Ya Existen vs. Dónde Hay Oportunidad de Mejora

| Hallazgo en el Código Real | Archivos Involucrados | Diagnóstico |
| :--- | :--- | :--- |
| **Checkout orquestador monolítico (~461 líneas)** | [checkout.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/orders/application/services/checkout.service.ts) | Mezcla validación de carrito, resolución de envío, cálculo de precios, reserva de stock, persistencia de pedido y pasarela de pago en un solo método largo. Ideal para **Facade + Builder + Chain of Responsibility + Strategy**. |
| **Transiciones de envío con `switch` estático** | [shipping-transition.policy.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/shipping/domain/policies/shipping-transition.policy.ts) | Al agregar nuevos couriers (Olva, Urbano, Delivery Express) o estados (reprogramado, devuelto), el `switch` crece y viola Open/Closed. Ideal para **State + Strategy**. |
| **Motor de precios con reglas fijas** | [pricing.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/carts/domain/services/pricing.service.ts) | Solo evalúa `Math.max(directPct, promoPct)` y un cupón porcentual simple. Difícil escalar a descuentos acumulables, 2x1, envío gratis por monto o cupones fijos. Ideal para **Decorator + Strategy**. |
| **Efectos secundarios acoplados tras eventos** | [payments.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/payments/application/services/payments.service.ts), [billing.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/billing/application/services/billing.service.ts) | Al confirmar pago o recibir compra, emitir comprobante, notificar, registrar auditoría y alertar stock bajo tienden a acoplar servicios entre sí. Ideal para **Observer (Event-Driven)**. |
| **Generación de comprobantes acoplada a un solo formato** | [billing.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/billing/application/services/billing.service.ts), [comprobante-template.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/lib/comprobante-template.ts) | Hoy genera HTML A4 imprimible. Para escalar a PDF servidor, XML UBL 2.1 SUNAT y ticket 80mm sin duplicar lógica, conviene **Bridge + Factory Method + Template Method**. |
| **Adaptadores ya bien encaminados** | [stripe-payment.adapter.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/payments/infrastructure/stripe/stripe-payment.adapter.ts), [argon2-password-hasher.adapter.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/auth/infrastructure/argon2-password-hasher.adapter.ts), [prisma-stock-reservation.adapter.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/inventory/infrastructure/prisma-stock-reservation.adapter.ts) | Ya utilizan **Adapter** (Puertos y Adaptadores). Listos para evolucionar a **Abstract Factory** cuando se integren pasarelas locales (Culqi, Niubiz, Izipay, Yape/Plin) y OSE SUNAT. |
| **Pipeline HTTP ya implementado** | [create-http-client.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/api/clients/create-http-client.ts), [global-exception.filter.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/shared/presentation/filters/global-exception.filter.ts) | Ya aplica **Factory Method** (clientes Axios por contexto) y **Chain of Responsibility** (Guards → Pipes → Interceptors → Filters). |

---

## 2. Matriz Completa de los 23 Patrones GoF en DataComp

| Categoría | Patrón GoF | Estado Actual | Prioridad en DataComp | Módulos Objetivo | Aporte Principal |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Creacional** | **Factory Method** | Parcial (`createHttpClient`) | **Alta** | `billing`, `notifications`, `comprobante-template` | Instanciar Boleta/Factura/Nota o canales de notificación sin `if/else` dispersos |
| **Creacional** | **Abstract Factory** | No aplicado | **Alta** | `payments`, `shipping` | Soportar familias completas de pasarelas (Culqi/Niubiz/Stripe) y couriers (Shalom/Olva) |
| **Creacional** | **Builder** | No aplicado | **Alta** | `orders/checkout`, `catalog` | Construir pedidos complejos y queries dinámicas paso a paso de forma legible e inmutable |
| **Creacional** | **Singleton** | Implementado | **Mantener** | `PrismaService`, `RefreshCoordinator`, caché logo | Una única pool de BD, coordinador único de refresh JWT y recursos cacheados |
| **Creacional** | **Prototype** | No aplicado | **Media** | `catalog` (admin), `purchases` | Clonar productos con 20+ especificaciones o duplicar órdenes de compra frecuentes |
| **Estructural** | **Adapter** | Implementado | **Mantener / Extender** | `payments`, `auth`, `inventory`, SUNAT OSE | Desacoplar el dominio de SDKs externos (Stripe, Argon2, Nubefact, Shalom API) |
| **Estructural** | **Facade** | Parcial (`CheckoutService`) | **Alta** | `orders/checkout`, `admin-layout` | Simplificar flujos multi-módulo detrás de una interfaz limpia y cohesionada |
| **Estructural** | **Decorator** | No aplicado | **Alta** | `carts/pricing`, `catalog` | Apilar reglas de descuento/impuesto/envío y capas de caché/logging dinámicamente |
| **Estructural** | **Proxy** | Parcial (Guards) | **Media-Alta** | `catalog` (caché en memoria), `inventory` | Cachear catálogo público (447+ productos) y proteger acceso a recursos costosos |
| **Estructural** | **Composite** | No aplicado | **Media** | `catalog` (Categorías / Combos PC) | Tratar productos individuales y Combos/Kits PC Gamer de forma uniforme |
| **Estructural** | **Bridge** | No aplicado | **Alta** | `billing`, `reports`, `purchases` | Separar tipo de documento (Factura, Boleta, Kardex) del formato (HTML, PDF, XML, CSV) |
| **Estructural** | **Flyweight** | Parcial (BD normalizada) | **Baja-Media** | `specifications`, `brands`, `shalom` | Compartir definiciones inmutables en memoria (30 specs × 450 productos) |
| **Comportamiento** | **Strategy** | Parcial | **Alta** | `shipping`, `promotions`, `payments` | Intercambiar algoritmos de envío, validación de cupones y cálculo fiscal en tiempo de ejecución |
| **Comportamiento** | **State** | Parcial (`ShippingTransitionPolicy`) | **Alta** | `orders`, `shipping`, `purchases` | Formalizar máquinas de estado con transiciones y acciones permitidas por cada estado |
| **Comportamiento** | **Observer** | No aplicado | **Muy Alta** | `orders`, `payments`, `billing`, `notifications`, `audit` | Desacoplar completamente efectos secundarios mediante eventos de dominio |
| **Comportamiento** | **Chain of Responsibility** | Implementado (HTTP) / Parcial (Checkout) | **Alta** | `orders/checkout`, Guards/Pipes, Axios | Encadenar validadores de checkout independientes y reutilizables |
| **Comportamiento** | **Command** | Parcial (cola carrito) | **Alta** | `audit`, `inventory`, `billing`, `ShopContext` | Encapsular acciones críticas del admin con auditoría automática y compensación |
| **Comportamiento** | **Template Method** | No aplicado | **Media-Alta** | `payments/webhooks`, generadores de reportes | Definir esqueletos fijos de procesamiento (firma → idempotencia → ejecución → log) |
| **Comportamiento** | **Mediator** | Parcial (`AdminLayout`) | **Media** | `frontend/admin`, `checkout` | Evitar dependencias cruzadas entre widgets, filtros, modales e invalidaciones de caché |
| **Comportamiento** | **Memento** | Parcial (`AuditService` JSON) | **Media** | `settings`, `catalog`, `audit` | Guardar y restaurar snapshots anteriores de precios o configuración de tienda |
| **Comportamiento** | **Iterator** | Parcial (`PaginatedResult`) | **Baja-Media** | `catalog`, `inventory/movements`, exportaciones | Recorrer grandes volúmenes (Kardex, catálogo) por lotes sin desbordar RAM |
| **Comportamiento** | **Visitor** | No aplicado | **Baja-Media** | `reports`, auditoría tributaria | Añadir nuevos reportes/cálculos sobre pedidos o inventario sin modificar las entidades |
| **Comportamiento** | **Interpreter** | No aplicado | **Baja** | `promotions` (reglas dinámicas) | Evaluar reglas de negocio configurables (ej. cupones por categoría + monto mínimo) |

---

## 3. Parte I — Patrones Creacionales

Los patrones creacionales abstraen el proceso de instanciación, ocultando cómo se crean y ensamblan objetos complejos del sistema.

---

### 3.1 Factory Method (Método de Fábrica)

#### ¿Qué problema resuelve en DataComp?
En [billing.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/billing/application/services/billing.service.ts) y [notifications.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/notifications/application/services/notifications.service.ts), decidir qué reglas fiscales aplicar según `BOLETA`, `FACTURA` o `NOTA_CREDITO`, o qué canal usar (`EMAIL`, `IN_APP`, `WHATSAPP`), suele resolverse con condicionales dispersos. En el frontend ya existe una buena base en [create-http-client.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/api/clients/create-http-client.ts).

#### ¿Cómo funciona y qué aporta?
Define una interfaz común (`ReceiptDocumentBuilder` o `NotificationChannel`) y delega en una fábrica la creación de la implementación concreta según el tipo solicitado.
- **Aporte:** permite añadir `NOTA_CREDITO`, `GUIA_REMISION` o canal `WHATSAPP` creando una sola clase nueva, sin tocar el código existente de emisión o despacho (**Principio Open/Closed**).

#### Estructura y Flujo

```mermaid
classDiagram
    class ReceiptIssuer {
        <<interface>>
        +validateCustomerDoc(docType, docNumber) void
        +resolveSeriesPrefix() string
        +buildDocumentPayload(order) ReceiptPayload
    }
    class FacturaIssuer {
        +validateCustomerDoc()
        +resolveSeriesPrefix() "F"
        +buildDocumentPayload()
    }
    class BoletaIssuer {
        +validateCustomerDoc()
        +resolveSeriesPrefix() "B"
        +buildDocumentPayload()
    }
    class ReceiptIssuerFactory {
        +create(type: ReceiptType) ReceiptIssuer
    }
    ReceiptIssuer <|.. FacturaIssuer
    ReceiptIssuer <|.. BoletaIssuer
    ReceiptIssuerFactory ..> ReceiptIssuer : crea
```

```mermaid
sequenceDiagram
    participant C as BillingController
    participant S as BillingService
    participant F as ReceiptIssuerFactory
    participant I as FacturaIssuer / BoletaIssuer
    C->>S: issueReceipt(orderId)
    S->>F: create(order.billing.receiptType)
    F-->>S: instancia concreta (FacturaIssuer)
    S->>I: validateCustomerDoc(RUC 11 dígitos)
    S->>I: buildDocumentPayload(order)
    I-->>S: payload tributario validado
    S-->>C: ReceiptResponseDto
```

#### Implementación Propuesta (Backend NestJS)

```ts
export interface ReceiptIssuer {
  validateCustomer(docType: string, docNumber: string): void;
  getDocumentTitle(): string;
  requiresTaxAddress(): boolean;
}

export class FacturaIssuer implements ReceiptIssuer {
  validateCustomer(docType: string, docNumber: string): void {
    if (docType !== 'RUC' || !/^(10|20)\d{9}$/.test(docNumber)) {
      throw new BusinessRuleViolationException('La Factura requiere un RUC válido de 11 dígitos.');
    }
  }
  getDocumentTitle(): string { return 'FACTURA ELECTRÓNICA'; }
  requiresTaxAddress(): boolean { return true; }
}

export class BoletaIssuer implements ReceiptIssuer {
  validateCustomer(docType: string, docNumber: string): void {
    if (docType === 'DNI' && !/^\d{8}$/.test(docNumber)) {
      throw new BusinessRuleViolationException('El DNI debe contener 8 dígitos.');
    }
  }
  getDocumentTitle(): string { return 'BOLETA DE VENTA ELECTRÓNICA'; }
  requiresTaxAddress(): boolean { return false; }
}

@Injectable()
export class ReceiptIssuerFactory {
  private readonly registry: Record<string, () => ReceiptIssuer> = {
    FACTURA: () => new FacturaIssuer(),
    BOLETA: () => new BoletaIssuer(),
  };

  create(receiptType: string): ReceiptIssuer {
    const creator = this.registry[receiptType.toUpperCase()];
    if (!creator) {
      throw new BusinessRuleViolationException(`Tipo de comprobante no soportado: ${receiptType}`);
    }
    return creator();
  }
}
```

---

### 3.2 Abstract Factory (Fábrica Abstracta)

#### ¿Qué problema resuelve en DataComp?
Cuando DataComp salga a producción en Perú, no dependerá de un solo proveedor:
- **Pagos:** podría integrar **Culqi**, **Niubiz**, **Izipay** o **Stripe**; cada proveedor requiere una familia coherente de 3 piezas: *creador de intento de pago*, *verificador de webhook* y *procesador de reembolso*.
- **Logística:** hoy soporta `RETIRO` y `SHALOM`, pero pronto podría sumar `OLVA` o `URBANO`; cada familia logística requiere: *validador de destino*, *calculador de flete* y *generador de guía/tracking*.

#### ¿Cómo funciona y qué aporta?
Provee una interfaz para crear **familias de objetos relacionados** sin especificar sus clases concretas, garantizando que nunca se mezcle, por ejemplo, un `WebhookVerifier` de Culqi con un `RefundClient` de Niubiz.

#### Flujo de Funcionamiento

```mermaid
flowchart LR
    CFG["Configuración Activa (PAYMENT_PROVIDER=CULQI | NIUBIZ | STRIPE)"] --> AF["PaymentProviderAbstractFactory"]
    AF -->|provider=CULQI| F1["CulqiProviderFactory"]
    AF -->|provider=NIUBIZ| F2["NiubizProviderFactory"]
    F1 --> C1["CulqiChargeClient"]
    F1 --> C2["CulqiWebhookVerifier"]
    F1 --> C3["CulqiRefundClient"]
    F2 --> N1["NiubizChargeClient"]
    F2 --> N2["NiubizWebhookVerifier"]
    F2 --> N3["NiubizRefundClient"]
```

#### Implementación Propuesta

```ts
export interface PaymentProviderFactory {
  createChargeClient(): ChargeClient;
  createWebhookVerifier(): WebhookVerifier;
  createRefundClient(): RefundClient;
}

@Injectable()
export class PaymentProviderRegistry {
  constructor(
    private readonly culqiFactory: CulqiProviderFactory,
    private readonly niubizFactory: NiubizProviderFactory,
  ) {}

  getFactory(provider: 'CULQI' | 'NIUBIZ'): PaymentProviderFactory {
    return provider === 'CULQI' ? this.culqiFactory : this.niubizFactory;
  }
}
```

---

### 3.3 Builder (Constructor)

#### ¿Qué problema resuelve en DataComp?
1. En [checkout.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/orders/application/services/checkout.service.ts), construir un `Order` involucra 7 subestructuras opcionales u obligatorias: `customer`, `details`, `billing`, `shipping`, `consignee`, `coupon` y `events`.
2. En [catalog.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/catalog/application/services/catalog.service.ts), armar el `Prisma.ProductWhereInput` (categoría, subcategoría, multimarca, rango de precio, stock, estado `ACTIVO`, búsqueda full-text) tiende a volverse un bloque difícil de probar.

#### ¿Cómo funciona y qué aporta?
Separa la construcción de un objeto complejo de su representación final mediante pasos encadenados y validaciones parciales.
- **Aporte:** código altamente legible, inmutable al llamar `.build()`, fácil de testear unitariamente paso por paso.

#### Flujo

```mermaid
flowchart LR
    A["new ProductQueryBuilder()"] --> B[".onlyActive()"]
    B --> C[".withCategory('Laptops')"]
    C --> D[".withBrands(['ASUS','Lenovo'])"]
    D --> E[".withPriceRange(1500, 4500)"]
    E --> F[".onlyInStock()"]
    F --> G[".build() -> Prisma.ProductWhereInput"]
```

#### Implementación Propuesta

```ts
export class ProductQueryBuilder {
  private readonly where: Prisma.ProductWhereInput = {};

  onlyActive(): this {
    this.where.status = 'ACTIVO';
    return this;
  }

  withSearch(term?: string): this {
    if (term?.trim()) {
      this.where.OR = [
        { name: { contains: term.trim(), mode: 'insensitive' } },
        { sku: { contains: term.trim(), mode: 'insensitive' } },
      ];
    }
    return this;
  }

  withBrands(brands?: string[]): this {
    if (brands?.length) {
      this.where.brand = { name: { in: brands } };
    }
    return this;
  }

  withPriceRange(min?: number, max?: number): this {
    if (min !== undefined || max !== undefined) {
      this.where.salePrice = { gte: min, lte: max };
    }
    return this;
  }

  onlyInStock(enabled?: boolean): this {
    if (enabled) {
      this.where.inventory = { stock: { gt: 0 } };
    }
    return this;
  }

  build(): Prisma.ProductWhereInput {
    return structuredClone(this.where);
  }
}
```

---

### 3.4 Singleton (Instancia Única)

#### Estado actual y cómo aplicarlo correctamente en DataComp
DataComp ya se apoya en Singleton en 4 puntos clave:
1. [prisma.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/infrastructure/database/prisma.service.ts): administrado como singleton por el contenedor IoC de NestJS (`@Global()`) para mantener una única pool de conexiones a PostgreSQL.
2. [refresh-coordinator.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/api/session/refresh-coordinator.ts): coordina que si 5 peticiones simultáneas reciben `401 Unauthorized`, se dispare **un solo** `POST /auth/refresh` y las demás esperen esa promesa.
3. `cachedLogoDataUrl` en [comprobante-template.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/lib/comprobante-template.ts): evita reconvertir el PNG oficial de DataComp a Base64 en cada impresión o descarga.
4. `StoreSetting` (ID=1 en PostgreSQL): configuración única de empresa.

> [!WARNING]
> Evita crear singletons estáticos manuales (`static instance`) en NestJS para servicios con estado mutable por solicitud; confía siempre en el scope por defecto de NestJS (singleton inyectable) para preservar la testabilidad con mocks.

---

### 3.5 Prototype (Prototipo)

#### ¿Qué problema resuelve en DataComp?
En el panel administrativo:
- Un operador carga una **Laptop ASUS ROG Strix** con 15 especificaciones técnicas, descripción, marca, garantía y peso; luego necesita crear la variante con 32 GB RAM / 1 TB SSD. Llenar los 25 campos desde cero genera errores.
- En [purchases.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/purchases/application/services/purchases.service.ts), las compras de reposición mensual al mismo proveedor repiten los mismos ítems.

#### ¿Cómo funciona y qué aporta?
El objeto implementa un método `clone(overrides)` que copia profundamente sus propiedades y relaciones (especificaciones, categoría, marca) reseteando identificadores únicos (`id`, `sku`, `createdAt`, `status`).

```mermaid
flowchart LR
    ORIG["Producto Original (SKU: LPG-ASU-001, 15 specs)"] -->|".clone({ sku: 'LPG-ASU-002', salePrice: 5499 })"| CLONE["Nuevo Borrador (mismas specs, stock 0, sin ID)"]
    CLONE -->|"POST /admin/products"| DB[("PostgreSQL")]
```

---

## 4. Parte II — Patrones Estructurales

Los patrones estructurales organizan clases y módulos en estructuras más grandes manteniendo bajo acoplamiento y alta flexibilidad.

---

### 4.1 Adapter (Adaptador)

#### Estado actual y extensión recomendada
El backend ya sigue **Arquitectura Hexagonal (Puertos y Adaptadores)**, cuya base técnica es el patrón Adapter:
- `PaymentGatewayPort` ← [stripe-payment.adapter.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/payments/infrastructure/stripe/stripe-payment.adapter.ts)
- `PasswordHasherPort` ← [argon2-password-hasher.adapter.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/auth/infrastructure/argon2-password-hasher.adapter.ts)
- `TokenIssuerPort` ← [jwt-token-issuer.adapter.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/auth/infrastructure/jwt-token-issuer.adapter.ts)
- `StockReservationPort` ← [prisma-stock-reservation.adapter.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/inventory/infrastructure/prisma-stock-reservation.adapter.ts)
- En el frontend: [api-error.mapper.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/api/errors/api-error.mapper.ts) adapta errores HTTP/Axios/RFC 7807 a un `ApiError` uniforme de la UI.

#### Próxima aplicación en Producción (Facturación Electrónica SUNAT)
Crear un puerto `ElectronicInvoicingPort` con un adaptador `NubefactSunatAdapter` o `FacturaloSunatAdapter` para enviar el comprobante a OSE/SUNAT y recibir `cdrUrl`, `xmlUrl` y `hashCpe` real, sin cambiar una sola línea de [billing.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/billing/application/services/billing.service.ts).

```mermaid
flowchart LR
    BS["BillingService (Dominio)"] --> PORT["ElectronicInvoicingPort (Interfaz)"]
    PORT <|.. AD1["NubefactSunatAdapter"]
    PORT <|.. AD2["MockLocalSunatAdapter (Dev/Test)"]
    AD1 --> EXT["API OSE / SUNAT"]
```

---

### 4.2 Facade (Fachada)

#### ¿Qué problema resuelve en DataComp?
1. [checkout.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/orders/application/services/checkout.service.ts) concentra 461 líneas tocando 6 dominios distintos.
2. [admin-layout.tsx](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/app/layouts/admin-layout.tsx) supera las 1,700 líneas orquestando ~25 queries, mappers y mutaciones CRUD en un solo archivo.

#### ¿Cómo funciona y qué aporta?
Proporciona una **interfaz unificada y simple** (`CheckoutFacade`, `useAdminCatalogFacade`, `useAdminOperationsFacade`) que delega en subsistemas pequeños y especializados.
- **Aporte:** reduce la carga cognitiva, facilita pruebas aisladas de cada sub-servicio y evita archivos "Dios" (*God Classes*).

```mermaid
flowchart TD
    CTRL["CheckoutController"] --> FAC["CheckoutFacade.execute(dto)"]
    FAC --> S1["CartValidationService"]
    FAC --> S2["DeliveryResolutionService"]
    FAC --> S3["PricingDecoratorPipeline"]
    FAC --> S4["StockReservationPort"]
    FAC --> S5["OrderPersistenceService"]
    FAC --> S6["PaymentOrchestrator"]
    FAC --> S7["DomainEventBus.publish(OrderCreated)"]
```

---

### 4.3 Decorator (Decorador)

#### ¿Qué problema resuelve en DataComp?
En [pricing.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/carts/domain/services/pricing.service.ts), las reglas de precio están codificadas rígidamente. En producción un e-commerce necesita activar/desactivar reglas comerciales dinámicamente (Cyber Wow, descuento por volumen, envío gratis > S/ 500, cupón de primera compra, IGV 18%).

#### ¿Cómo funciona y qué aporta?
Envuelve un calculador base (`BasePriceCalculator`) con capas sucesivas que implementan la misma interfaz `PriceCalculator`, agregando o descontando sobre el resultado anterior.
- **Aporte:** combina reglas en cualquier orden sin explosión de subclases ni `if/else` anidados.

```mermaid
flowchart LR
    BASE["BaseCatalogPriceCalculator"] --> D1["ProductPromotionDecorator"]
    D1 --> D2["CouponDiscountDecorator"]
    D2 --> D3["FreeShippingThresholdDecorator"]
    D3 --> D4["IgvPeru18TaxDecorator"]
    D4 --> RES["PricingResult Final"]
```

#### Implementación Propuesta

```ts
export interface PriceCalculator {
  calculate(context: PricingContext): PricingBreakdown;
}

export abstract class PriceDecorator implements PriceCalculator {
  constructor(protected readonly wrapped: PriceCalculator) {}
  abstract calculate(context: PricingContext): PricingBreakdown;
}

export class CouponDiscountDecorator extends PriceDecorator {
  calculate(context: PricingContext): PricingBreakdown {
    const current = this.wrapped.calculate(context);
    if (!context.coupon || current.afterProductDiscount.amount < context.coupon.minimumPurchase) {
      return current;
    }
    const couponDiscount = current.afterProductDiscount.percentage(context.coupon.discountPercentage);
    return {
      ...current,
      couponDiscount,
      totalDiscount: current.totalDiscount.add(couponDiscount),
      merchandiseTotal: current.merchandiseTotal.subtract(couponDiscount),
    };
  }
}
```

---

### 4.4 Proxy

#### ¿Qué problema resuelve en DataComp?
Cada vez que un visitante entra a la tienda online, `GET /api/v1/products`, `GET /api/v1/categories` y `GET /api/v1/brands` consultan PostgreSQL con joins de especificaciones, imágenes, promociones e inventario. Bajo alto tráfico en producción, esto recarga la BD innecesariamente.

#### ¿Cómo funciona y qué aporta?
Un **Caching Proxy** (`CachedCatalogServiceProxy`) implementa la misma interfaz de lectura que [catalog.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/catalog/application/services/catalog.service.ts), interceptando las lecturas para servir desde caché en memoria (TTL 60s) e invalidando automáticamente cuando el admin edita un producto, categoría o stock.

```mermaid
sequenceDiagram
    participant U as Tienda Online
    participant P as CachedCatalogProxy
    participant R as Memory Cache
    participant S as CatalogService (PostgreSQL)
    U->>P: listPublicProducts(filters)
    P->>R: GET catalog:products:{hash}
    alt Cache HIT
        R-->>P: JSON cacheado
        P-->>U: Respuesta en < 5ms
    else Cache MISS
        P->>S: listPublicProducts(filters)
        S-->>P: PaginatedResult (447 activos)
        P->>R: SETEX catalog:products:{hash} 60s
        P-->>U: Respuesta
    end
```

---

### 4.5 Composite (Compuesto)

#### ¿Qué problema resuelve en DataComp?
En tiendas de tecnología como DataComp es muy común vender **PCs Armadas / Combos Gamer** (compuestos por Procesador + Placa + RAM + SSD + GPU + Case) y además manejar jerarquías de categorías/subcategorías.

#### ¿Cómo funciona y qué aporta?
Permite tratar de manera idéntica un **Producto Simple** (*Hoja*) y un **Combo/Kit** (*Compuesto*) bajo la interfaz `SellableItem`:
- `getPrice()`: suma precios de componentes menos descuento del combo.
- `getAvailableStock()`: retorna el mínimo `Math.floor(stockComponente / cantidadRequerida)` de todos sus componentes.
- `getTotalWeightKg()`: suma pesos para el cálculo de envío Shalom.

```mermaid
classDiagram
    class SellableItem {
        <<interface>>
        +getPrice() Money
        +getAvailableStock() number
        +getTotalWeightKg() number
    }
    class SingleProduct {
        -product: Product
        +getPrice() Money
        +getAvailableStock() number
        +getTotalWeightKg() number
    }
    class ProductBundleComposite {
        -children: Array~SellableItem~
        -bundleDiscountPct: number
        +add(item: SellableItem) void
        +getPrice() Money
        +getAvailableStock() number
        +getTotalWeightKg() number
    }
    SellableItem <|.. SingleProduct
    SellableItem <|.. ProductBundleComposite
    ProductBundleComposite o--> SellableItem
```

---

### 4.6 Bridge (Puente)

#### ¿Qué problema resuelve en DataComp?
Actualmente [comprobante-template.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/lib/comprobante-template.ts) genera comprobantes en HTML A4. Si el sistema necesita exportar **4 documentos** (`Factura`, `Boleta`, `Orden de Compra`, `Reporte de Inventario`) en **4 formatos** (`HTML A4`, `PDF binario`, `XML UBL SUNAT`, `CSV/Excel`), sin Bridge terminarías con $4 \times 4 = 16$ clases.

#### ¿Cómo funciona y qué aporta?
Separa la jerarquía de **Abstracción (Documentos)** de la jerarquía de **Implementación (Renderizadores)** conectándolas por composición ($4 + 4 = 8$ clases).

```mermaid
flowchart LR
    subgraph ABS["Abstracción: Documentos"]
        DOC["BusinessDocument (abstract)"]
        D1["ComprobanteDocument"]
        D2["OrdenCompraDocument"]
        D3["ReporteVentasDocument"]
        D1 --> DOC
        D2 --> DOC
        D3 --> DOC
    end

    subgraph IMP["Implementación: Renderizadores"]
        REN["DocumentRenderer (interface)"]
        R1["HtmlA4Renderer"]
        R2["PdfServerRenderer"]
        R3["SunatXmlUblRenderer"]
        R4["CsvExcelRenderer"]
        R1 -.-> REN
        R2 -.-> REN
        R3 -.-> REN
        R4 -.-> REN
    end

    DOC -->|"usa (bridge)"| REN
```

---

### 4.7 Flyweight (Peso Ligero)

#### ¿Cómo aplica en DataComp?
El sistema tiene **30 definiciones de especificaciones**, **14 marcas** y **44 agencias Shalom** que se repiten miles de veces en los **450 productos** (2,970 filas en `producto_especificaciones`) y decenas de envíos.
- **Estado intrínseco (compartido en memoria):** `{ id, name, group, unit }` de cada especificación o marca.
- **Estado extrínseco (único por fila):** `{ productId, value, position }`.
- **Aporte:** en el frontend (catálogo + comparador de productos) y en exportaciones masivas, mantener diccionarios normalizados (`Map<specId, SpecificationMeta>`) reduce duplicación de objetos y acelera búsquedas $O(1)$.

---

## 5. Parte III — Patrones de Comportamiento

Los patrones de comportamiento definen cómo se comunican los objetos y cómo se distribuyen las responsabilidades en flujos de negocio dinámicos.

---

### 5.1 Strategy (Estrategia)

#### ¿Qué problema resuelve en DataComp?
1. **Métodos de entrega:** `RETIRO` (costo S/ 0, valida `pickupLocationId`, no requiere consignatario) vs `ENVIO` por Shalom (calcula flete por peso/destino, valida `shalomAgencyId`, exige consignatario) vs futuro `DELIVERY_LIMA`.
2. **Tipos de cupón:** hoy todos los cupones son porcentuales; en producción surgirán cupones de monto fijo (S/ 50), envío gratis o descuento por categoría.

#### ¿Cómo funciona y qué aporta?
Encapsula cada algoritmo en una clase intercambiable con una interfaz común (`DeliveryStrategy` o `CouponStrategy`), seleccionada dinámicamente en tiempo de ejecución.

```mermaid
classDiagram
    class DeliveryStrategy {
        <<interface>>
        +supports(method: DeliveryMethod) boolean
        +validateDestination(dto) Promise~ResolvedDestination~
        +calculateCost(items, destination) Money
    }
    class PickupStoreStrategy {
        +supports()
        +validateDestination()
        +calculateCost() "S/ 0.00"
    }
    class ShalomAgencyStrategy {
        +supports()
        +validateDestination()
        +calculateCost() "Según peso/zona"
    }
    class DeliveryContext {
        -strategies: DeliveryStrategy[]
        +resolve(method) DeliveryStrategy
    }
    DeliveryStrategy <|.. PickupStoreStrategy
    DeliveryStrategy <|.. ShalomAgencyStrategy
    DeliveryContext o--> DeliveryStrategy
```

---

### 5.2 State (Estado)

#### ¿Qué problema resuelve en DataComp?
Tanto los **Pedidos** (`PENDIENTE` → `CONFIRMADO` → `COMPLETADO` / `CANCELADO` / `EXPIRADO`) como los **Envíos** ([shipping-transition.policy.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/shipping/domain/policies/shipping-transition.policy.ts)) y las **Órdenes de Compra** (`PENDIENTE` → `RECIBIDA` / `ANULADA`) tienen reglas estrictas de transición y efectos distintos por estado (por ejemplo, pasar a `ENTREGADO_AGENCIA` exige `shalomOrderNumber` y `shalomCode`; pasar un pedido a `CANCELADO` desde `PENDIENTE` libera reservas, mientras que desde `CONFIRMADO` requiere reembolso + devolución de stock).

#### ¿Cómo funciona y qué aporta?
Cada estado se modela como una clase concreta (`PendingShippingState`, `PreparingShippingState`, `ReadyShippingState`, `HandedToShalomState`, `DeliveredShippingState`) que sabe qué transiciones permite y qué validaciones exige.

#### Flujo de Estados (Envíos)

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE
    PENDIENTE --> PREPARANDO : iniciarPreparacion()
    PREPARANDO --> LISTO : marcarListo()
    LISTO --> ENTREGADO : entregarEnSede() [RETIRO]
    LISTO --> ENTREGADO_AGENCIA : entregarAShalom(orden, codigo) [ENVIO]
    ENTREGADO_AGENCIA --> ENTREGADO : confirmarEntregaCliente() [ENVIO]
    ENTREGADO --> [*]
```

#### Implementación Propuesta

```ts
export interface ShippingState {
  readonly code: ShippingStatus;
  canTransitionTo(next: ShippingStatus, method: DeliveryMethod): boolean;
  validateTransitionData(next: ShippingStatus, dto: AdvanceShippingDto): void;
}

export class ReadyShippingState implements ShippingState {
  readonly code = ShippingStatus.READY;

  canTransitionTo(next: ShippingStatus, method: DeliveryMethod): boolean {
    return method === DeliveryMethod.ENVIO
      ? next === ShippingStatus.HANDED_TO_SHALOM
      : next === ShippingStatus.DELIVERED;
  }

  validateTransitionData(next: ShippingStatus, dto: AdvanceShippingDto): void {
    if (next === ShippingStatus.HANDED_TO_SHALOM && (!dto.shalomOrderNumber || !dto.shalomCode)) {
      throw new BusinessRuleViolationException(
        'Para entregar a agencia Shalom se requiere número de orden y código de recojo.',
      );
    }
  }
}
```

---

### 5.3 Observer (Observador / Eventos de Dominio)

#### ¿Qué problema resuelve en DataComp?
Es el patrón de **mayor retorno arquitectónico** para DataComp. Hoy, cuando un pago se confirma o se recibe una orden de compra, múltiples módulos necesitan reaccionar:
- Confirmación de pago → 1) Confirmar pedido, 2) Consumir reserva de stock, 3) Emitir comprobante electrónico, 4) Crear notificación al cliente, 5) Enviar correo, 6) Registrar evento de auditoría.
- Ajuste de inventario → Si `stock <= minimumStock`, generar alerta al panel admin.

Sin Observer, `PaymentsService` tendría que inyectar 6 servicios distintos creando acoplamiento circular.

#### ¿Cómo funciona y qué aporta?
El servicio origen solo publica un evento inmutable (`OrderPaidEvent`) a través de un bus (`@nestjs/event-emitter`). Cada módulo suscribe su propio listener independiente.

```mermaid
sequenceDiagram
    participant PAY as PaymentsService
    participant BUS as EventEmitter2 (Subject)
    participant ORD as OrderConfirmListener
    participant BIL as AutoBillingListener
    participant NOT as NotificationListener
    participant AUD as AuditLogListener

    PAY->>BUS: emit("order.paid", { orderId, paymentId, total })
    par Ejecución desacoplada
        BUS->>ORD: Confirmar pedido y consumir reserva
    and
        BUS->>BIL: Emitir Boleta/Factura automática
    and
        BUS->>NOT: Crear notificación "Pedido confirmado"
    and
        BUS->>AUD: Guardar trazabilidad en tabla auditorias
    end
```

---

### 5.4 Chain of Responsibility (Cadena de Responsabilidad)

#### ¿Dónde ya está y dónde ampliarlo en DataComp?
- **Ya implementado (HTTP):**
  - Backend: `JwtAuthGuard` → `RolesGuard` → `ValidationPipe` → `ParseBigIntPipe` → `LoggingInterceptor` → `Controller` → `GlobalExceptionFilter`.
  - Frontend: `createAuthRequestInterceptor` → `Axios` → `createErrorResponseInterceptor` (maneja `401` + refresh y mapea errores).
- **Ampliación recomendada (Validación de Checkout):**
  Dividir las validaciones previas de [checkout.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/orders/application/services/checkout.service.ts) en manejadores encadenados:

```mermaid
flowchart LR
    REQ["CreateCheckoutRequestDto"] --> H1["CartActiveHandler"]
    H1 --> H2["StockAvailabilityHandler"]
    H2 --> H3["CouponEligibilityHandler"]
    H3 --> H4["DeliveryDestinationHandler"]
    H4 --> H5["BillingDocumentHandler"]
    H5 --> OK["Checkout Validado"]
```

---

### 5.5 Command (Comando)

#### ¿Qué problema resuelve en DataComp?
En el panel admin, acciones críticas como **Anular Comprobante**, **Ajustar Stock Manualmente**, **Recibir Orden de Compra** o **Cambiar Estado de Pedido** deben:
1. Validarse,
2. Ejecutarse dentro de una transacción,
3. Registrar automáticamente en [audit.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/audit/application/services/audit.service.ts) qué usuario hizo qué cambio (`anterior` vs `nuevo`).

Además, en el frontend ya existe una forma práctica de cola de comandos en [ShopContext.tsx](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/context/ShopContext.tsx) (`cartMutationQueueRef`), que serializa comandos del carrito para evitar condiciones de carrera.

#### Flujo con Bus de Comandos Auditado

```mermaid
sequenceDiagram
    participant CTRL as AdminController
    participant BUS as AuditedCommandBus
    participant CMD as VoidReceiptCommand
    participant AUD as AuditService
    CTRL->>BUS: execute(new VoidReceiptCommand(id, reason, adminId))
    BUS->>CMD: captureBeforeSnapshot()
    BUS->>CMD: execute()
    CMD-->>BUS: afterSnapshot
    BUS->>AUD: log({ userId, entity, action, previousData, newData })
    BUS-->>CTRL: resultado
```

---

### 5.6 Template Method (Método Plantilla)

#### ¿Qué problema resuelve en DataComp?
1. **Procesamiento de Webhooks de Pagos:** hoy existe [stripe-webhook.controller.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/payments/presentation/controllers/stripe-webhook.controller.ts). Al sumar webhooks de Culqi o Niubiz, el algoritmo general siempre tiene los mismos 5 pasos fijos y solo cambian detalles puntuales.
2. **Generación de Reportes y Comprobantes:** validar datos → consultar BD → calcular totales → formatear salida.

#### Flujo

```mermaid
flowchart TD
    T["AbstractWebhookProcessor.process(req)"] --> S1["1. verifySignature(req) [abstracto]"]
    S1 --> S2["2. parseEventId(req) [abstracto]"]
    S2 --> S3["3. checkIdempotency(eventId) [fijo en base]"]
    S3 -->|Ya procesado| SKIP["Retornar 200 OK (idempotente)"]
    S3 -->|Nuevo| S4["4. dispatchBusinessEvent(payload) [abstracto]"]
    S4 --> S5["5. markEventProcessed(eventId) [fijo en base]"]
```

---

### 5.7 Mediator (Mediador)

#### ¿Cómo aplica en DataComp?
En el frontend, la página de Checkout y el panel administrativo (`AdminLayout`) coordinan múltiples componentes (Carrito, Cupón, Dirección/Shalom, Facturación, Pago, Toasts, invalidación de TanStack Query). Un **Mediator** (`useCheckoutCoordinator` o `AdminSyncMediator`) centraliza la comunicación entre widgets para que el widget de Cupón no necesite conocer al widget de Pago ni al de Envío; solo notifica al mediador `couponChanged` y este recalcula totales y actualiza las secciones afectadas.

---

### 5.8 Memento (Recuerdo / Instantánea)

#### ¿Cómo aplica en DataComp?
La tabla `auditorias` en PostgreSQL ya guarda `datos_anteriores` y `datos_nuevos` en formato `JSONB`. Formalizar esto con **Memento** permite crear un servicio `ConfigHistoryCaretaker` para:
- Guardar snapshots de `StoreSetting` (datos de empresa, IGV, dirección) o campañas de precios antes de un evento masivo (Cyber Wow).
- Ofrecer un botón **"Restaurar versión anterior"** en el panel admin sin depender de scripts SQL manuales.

---

### 5.9 Iterator (Iterador)

#### ¿Cómo aplica en DataComp?
Cuando DataComp crezca a miles de pedidos y decenas de miles de movimientos de Kardex (`movimientos_inventario`), cargar todo en memoria para exportar CSV/Excel o sincronizar inventario colapsará el servidor. Un **Async Generator Iterator** (`async *iterateInventoryMovements(batchSize = 500)`) recorre registros por cursor (`id > lastId`) consumiendo memoria constante $O(1)$. En el frontend, [admin-pagination.tsx](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/ui/admin-pagination.tsx) ya estandariza el recorrido paginado de 15 en 15.

---

### 5.10 Visitor (Visitante)

#### ¿Cómo aplica en DataComp?
Los módulos de **Reportes de Ventas e Inventario** necesitan ejecutar múltiples cálculos distintos sobre las mismas estructuras (`Order`, `OrderDetail`, `Product`, `Inventory`):
- `TaxDeclarationVisitor` (resumen mensual de base imponible e IGV para PDT SUNAT).
- `InventoryValuationVisitor` (valorización a costo de compra vs. precio de venta por categoría).
- `MarginAnalysisVisitor` (margen bruto por marca/producto).

Con Visitor, cada nuevo reporte se añade como una clase visitante sin modificar ni recargar las entidades de dominio.

---

### 5.11 Interpreter (Intérprete)

#### ¿Cómo aplica en DataComp?
Si en el futuro el área comercial de DataComp desea crear reglas de promociones dinámicas desde el panel admin sin pedir despliegues de código (por ejemplo: `subtotal >= 1000 AND categoria == "Laptops" AND primeraCompra == true`), un **Interpreter** liviano evalúa un árbol de expresiones (AST JSON guardado en la tabla `cupones` o `producto_promociones`) contra el contexto del carrito.

---

## 6. Flujo Integral: Cómo Interactúan los Patrones GoF en una Compra Real

El siguiente diagrama muestra cómo trabajarían coordinadamente los principales patrones GoF en el flujo más crítico de DataComp (desde el clic en **"Pagar"** hasta el comprobante y el envío):

```mermaid
sequenceDiagram
    actor CLI as Cliente
    participant FAC as CheckoutFacade
    participant COR as ValidationChain (CoR)
    participant STR as DeliveryStrategy (Shalom/Retiro)
    participant DEC as PricingDecorators
    participant BLD as OrderBuilder
    participant AF as PaymentAbstractFactory
    participant BUS as DomainEventBus (Observer)
    participant ST as ShippingStateMachine
    participant BR as ReceiptBridge (Factory+Bridge)

    CLI->>FAC: POST /checkout
    FAC->>COR: validate(cart, stock, coupon, billing)
    COR-->>FAC: OK
    FAC->>STR: resolveDestination & calculateShipping()
    STR-->>FAC: destino + costo envío
    FAC->>DEC: calculate(items, promos, coupon, igv)
    DEC-->>FAC: PricingResult exacto
    FAC->>BLD: buildOrder(cart, pricing, shipping, billing)
    BLD-->>FAC: Order + StockReservations
    FAC->>AF: createChargeClient().createIntent(order)
    AF-->>CLI: Pago confirmado

    AF->>BUS: publish(OrderPaidEvent)
    BUS->>ST: Inicializar envío (PENDIENTE)
    BUS->>BR: Factory(BOLETA/FACTURA) + Renderer(HTML/PDF/XML)
    BUS-->>CLI: Notificación + Comprobante listo
```

---

## 7. Hoja de Ruta Recomendada para Producción

> [!IMPORTANT]
> No implementes los 23 patrones a la vez. Aplica los patrones de forma incremental donde resuelvan un problema real de mantenimiento o escalabilidad.

### Fase 1 — Alto Impacto Inmediato (Antes o justo después del lanzamiento)
1. **Observer (`@nestjs/event-emitter`):** desacoplar pago confirmado → comprobante → notificación → auditoría → alerta de stock bajo.
2. **State:** refactorizar [shipping-transition.policy.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/shipping/domain/policies/shipping-transition.policy.ts) y estados de `Order` en máquinas de estado formales.
3. **Facade + Chain of Responsibility + Strategy:** dividir [checkout.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/orders/application/services/checkout.service.ts) en validadores independientes, estrategias de entrega y fachada limpia.

### Fase 2 — Escalabilidad Comercial y Tributaria
4. **Factory Method + Bridge:** evolucionar [billing.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/billing/application/services/billing.service.ts) y [comprobante-template.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/frontend/src/shared/lib/comprobante-template.ts) para soportar salida HTML, PDF servidor y XML UBL SUNAT.
5. **Abstract Factory + Adapter:** habilitar múltiples pasarelas peruanas (Culqi, Niubiz, Izipay) y OSE SUNAT sin tocar lógica de negocio.
6. **Decorator:** modularizar [pricing.service.ts](file:///c:/Users/Personal/Documents/UNI/Repositorio%20Git%20Clone/ecommerce/ecommerce_datacomp/backend/src/modules/carts/domain/services/pricing.service.ts) para nuevas campañas promocionales.
7. **Command:** centralizar la auditoría automática en `AuditService` para acciones administrativas críticas.

### Fase 3 — Optimización y Funcionalidades Avanzadas
8. **Proxy (Caché en memoria):** acelerar lecturas del catálogo público.
9. **Builder:** simplificar filtros complejos en `CatalogService` y reportes.
10. **Prototype / Composite / Memento:** habilitar clonación de productos con especificaciones, venta de Combos PC Gamer y rollback de configuraciones.

### Cuándo NO aplicar patrones GoF (Prevención de Sobreingeniería)
- **CRUDs simples** como Marcas (`brands`), Roles (`roles`), Categorías o Sedes de Retiro **no** necesitan Abstract Factory, Visitor ni Interpreter; mantenerlos directos con NestJS + Prisma es más limpio, rápido y fácil de mantener.
- **No duplicar lo que ya resuelve el framework:** NestJS ya provee Singleton (DI), Chain of Responsibility (Guards/Pipes/Interceptors/Filters) y módulos desacoplados; TanStack Query ya resuelve caché y sincronización en el frontend.
