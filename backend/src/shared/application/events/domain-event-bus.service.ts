import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter } from 'node:events';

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

/**
 * Patrón GoF: Observer (Subject / Event Bus tipado).
 * Desacopla la emisión de hechos de dominio de sus observadores (auditoría,
 * notificaciones, alertas, métricas) mediante suscripciones tipadas.
 */
@Injectable()
export class DomainEventBus {
  private readonly emitter = new EventEmitter();
  private readonly logger = new Logger(DomainEventBus.name);

  constructor() {
    this.emitter.setMaxListeners(30);
  }

  publish<K extends DomainEventName>(event: K, payload: DomainEventMap[K]): void {
    const listeners = this.emitter.listeners(event);
    for (const listener of listeners) {
      Promise.resolve()
        .then(() => (listener as (data: DomainEventMap[K]) => unknown)(payload))
        .catch((err) => {
          this.logger.error(
            `Error en observador del evento "${event}": ${(err as Error)?.message || err}`,
          );
        });
    }
    const wildcardListeners = this.emitter.listeners('__all__');
    for (const listener of wildcardListeners) {
      Promise.resolve()
        .then(() => (listener as (ev: { type: DomainEventName; payload: unknown }) => unknown)({ type: event, payload }))
        .catch(() => {});
    }
  }

  subscribe<K extends DomainEventName>(
    event: K,
    handler: (payload: DomainEventMap[K]) => void | Promise<void>,
  ): () => void {
    this.emitter.on(event, handler);
    return () => {
      this.emitter.off(event, handler);
    };
  }

  subscribeAll(
    handler: (event: { type: DomainEventName; payload: unknown }) => void,
  ): () => void {
    this.emitter.on('__all__', handler);
    return () => {
      this.emitter.off('__all__', handler);
    };
  }
}
