export interface ReceiptIssuedEvent {
    receiptId: string;
    orderId: string;
    fullNumber: string;
    receiptType: string;
    total: string;
}
export interface ReceiptVoidedEvent {
    receiptId: string;
    orderId: string;
    fullNumber: string;
    reason: string;
}
export interface ShippingStatusChangedEvent {
    orderId: string;
    previousStatus: string;
    newStatus: string;
    deliveryMethod: string;
    userId?: string;
}
export interface OrderCreatedEvent {
    orderId: string;
    orderNumber: string;
    customerId?: string;
    total: string;
    deliveryMethod: string;
}
export interface OrderPaidEvent {
    orderId: string;
    orderNumber: string;
    customerId?: string;
    paymentIntentId: string;
    amountCents: number;
    cardBrand?: string;
    cardLast4?: string;
}
export interface StockLowEvent {
    productId: string;
    sku: string;
    productName: string;
    stock: number;
    minimumStock: number;
}
export interface CatalogUpdatedEvent {
    namespace: string;
}
export interface InventoryUpdatedEvent {
    productId: string;
    stock: number;
}
export interface SettingsUpdatedEvent {
    updatedAt: string;
}
export interface DomainEventMap {
    'receipt.issued': ReceiptIssuedEvent;
    'receipt.voided': ReceiptVoidedEvent;
    'shipping.status_changed': ShippingStatusChangedEvent;
    'order.created': OrderCreatedEvent;
    'order.paid': OrderPaidEvent;
    'stock.low': StockLowEvent;
    'catalog.updated': CatalogUpdatedEvent;
    'inventory.updated': InventoryUpdatedEvent;
    'settings.updated': SettingsUpdatedEvent;
}
export type DomainEventName = keyof DomainEventMap;
export declare class DomainEventBus {
    private readonly emitter;
    private readonly logger;
    constructor();
    publish<K extends DomainEventName>(event: K, payload: DomainEventMap[K]): void;
    subscribe<K extends DomainEventName>(event: K, handler: (payload: DomainEventMap[K]) => void | Promise<void>): () => void;
    subscribeAll(handler: (event: {
        type: DomainEventName;
        payload: unknown;
    }) => void): () => void;
}
