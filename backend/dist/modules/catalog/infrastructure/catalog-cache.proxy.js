"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogCacheProxy = void 0;
const common_1 = require("@nestjs/common");
const domain_event_bus_service_1 = require("../../../shared/application/events/domain-event-bus.service");
let CatalogCacheProxy = class CatalogCacheProxy {
    eventBus;
    store = new Map();
    inflight = new Map();
    ttlMs = 120_000;
    constructor(eventBus) {
        this.eventBus = eventBus;
    }
    async getOrLoad(namespace, key, loader) {
        const compositeKey = `${namespace}:${key}`;
        const now = Date.now();
        const cached = this.store.get(compositeKey);
        if (cached && cached.expiresAt > now) {
            return cached.value;
        }
        const pending = this.inflight.get(compositeKey);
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
    invalidate(namespace) {
        const prefixes = namespace === 'products' ? ['products:', 'admin_products:'] : [`${namespace}:`];
        for (const key of this.store.keys()) {
            if (prefixes.some((p) => key.startsWith(p))) {
                this.store.delete(key);
            }
        }
        this.eventBus?.publish('catalog.updated', { namespace });
    }
    invalidateAll() {
        this.store.clear();
        this.eventBus?.publish('catalog.updated', { namespace: 'all' });
    }
};
exports.CatalogCacheProxy = CatalogCacheProxy;
exports.CatalogCacheProxy = CatalogCacheProxy = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Optional)()),
    __metadata("design:paramtypes", [domain_event_bus_service_1.DomainEventBus])
], CatalogCacheProxy);
//# sourceMappingURL=catalog-cache.proxy.js.map