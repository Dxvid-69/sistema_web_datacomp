import { DomainEventBus } from '../../../shared/application/events/domain-event-bus.service';
export type CatalogCacheNamespace = 'categories' | 'brands' | 'products' | 'admin_products';
export declare class CatalogCacheProxy {
    private readonly eventBus?;
    private readonly store;
    private readonly inflight;
    private readonly ttlMs;
    constructor(eventBus?: DomainEventBus | undefined);
    getOrLoad<T>(namespace: CatalogCacheNamespace, key: string, loader: () => Promise<T>): Promise<T>;
    invalidate(namespace: CatalogCacheNamespace): void;
    invalidateAll(): void;
}
