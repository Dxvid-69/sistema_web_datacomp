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
var DomainEventBus_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainEventBus = void 0;
const common_1 = require("@nestjs/common");
const node_events_1 = require("node:events");
let DomainEventBus = DomainEventBus_1 = class DomainEventBus {
    emitter = new node_events_1.EventEmitter();
    logger = new common_1.Logger(DomainEventBus_1.name);
    constructor() {
        this.emitter.setMaxListeners(30);
    }
    publish(event, payload) {
        const listeners = this.emitter.listeners(event);
        for (const listener of listeners) {
            Promise.resolve()
                .then(() => listener(payload))
                .catch((err) => {
                this.logger.error(`Error en observador del evento "${event}": ${err?.message || err}`);
            });
        }
        const wildcardListeners = this.emitter.listeners('__all__');
        for (const listener of wildcardListeners) {
            Promise.resolve()
                .then(() => listener({ type: event, payload }))
                .catch(() => { });
        }
    }
    subscribe(event, handler) {
        this.emitter.on(event, handler);
        return () => {
            this.emitter.off(event, handler);
        };
    }
    subscribeAll(handler) {
        this.emitter.on('__all__', handler);
        return () => {
            this.emitter.off('__all__', handler);
        };
    }
};
exports.DomainEventBus = DomainEventBus;
exports.DomainEventBus = DomainEventBus = DomainEventBus_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], DomainEventBus);
//# sourceMappingURL=domain-event-bus.service.js.map