import { Injectable, Optional } from '@nestjs/common';
import { DomainEventBus } from '../../../shared/application/events/domain-event-bus.service';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export type CatalogCacheNamespace = 'categories' | 'brands' | 'products' | 'admin_products';

/**
 * Patrón GoF: Proxy (Caching Proxy).
 * Intercepta lecturas del catálogo y sirve resultados en memoria con coalescing de peticiones
 * concurrentes y TTL (120s), invalidando automáticamente al producirse mutaciones.
 */
@Injectable()
export class CatalogCacheProxy {
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly inflight = new Map<string, Promise<unknown>>();
  private readonly ttlMs = 120_000;

  constructor(@Optional() private readonly eventBus?: DomainEventBus) {}

  async getOrLoad<T>(
    namespace: CatalogCacheNamespace,
    key: string,
    loader: () => Promise<T>,
  ): Promise<T> {
    const compositeKey = `${namespace}:${key}`;
    const now = Date.now();
    const cached = this.store.get(compositeKey) as CacheEntry<T> | undefined;

    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    const pending = this.inflight.get(compositeKey) as Promise<T> | undefined;
    if (pending) {
      return pending;
    }

    const promise = loader()
      .then((freshValue) => {
        this.store.set(compositeKey, {
          value: freshValue,
          expiresAt: Date.now() + this.ttlMs,
        });
        this.inflight.delete(compositeKey);
        return freshValue;
      })
      .catch((err) => {
        this.inflight.delete(compositeKey);
        throw err;
      });

    this.inflight.set(compositeKey, promise);
    return promise;
  }

  invalidate(namespace: CatalogCacheNamespace): void {
    const prefixes =
      namespace === 'products' ? ['products:', 'admin_products:'] : [`${namespace}:`];
    for (const key of this.store.keys()) {
      if (prefixes.some((p) => key.startsWith(p))) {
        this.store.delete(key);
      }
    }
    this.eventBus?.publish('catalog.updated', { namespace });
  }

  invalidateAll(): void {
    this.store.clear();
    this.eventBus?.publish('catalog.updated', { namespace: 'all' });
  }
}
