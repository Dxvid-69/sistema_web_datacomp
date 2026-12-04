import { Injectable, Optional } from '@nestjs/common';
import { DomainEventBus } from '../../../shared/application/events/domain-event-bus.service';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export type CatalogCacheNamespace = 'categories' | 'brands' | 'products';

/**
 * Patrón GoF: Proxy (Caching Proxy).
 * Intercepta lecturas públicas del catálogo y sirve resultados en memoria con TTL corto (30s),
 * invalidando automáticamente al producirse mutaciones administrativas.
 */
@Injectable()
export class CatalogCacheProxy {
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly ttlMs = 30_000;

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

    const freshValue = await loader();
    this.store.set(compositeKey, {
      value: freshValue,
      expiresAt: now + this.ttlMs,
    });

    return freshValue;
  }

  invalidate(namespace: CatalogCacheNamespace): void {
    const prefix = `${namespace}:`;
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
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
