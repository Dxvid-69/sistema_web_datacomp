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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainEventsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const rxjs_1 = require("rxjs");
const public_decorator_1 = require("../../presentation/decorators/public.decorator");
const domain_event_bus_service_1 = require("./domain-event-bus.service");
let DomainEventsController = class DomainEventsController {
    eventBus;
    constructor(eventBus) {
        this.eventBus = eventBus;
    }
    streamEvents() {
        const domainStream$ = new rxjs_1.Observable((subscriber) => {
            const unsubscribe = this.eventBus.subscribeAll((ev) => {
                subscriber.next({
                    type: 'domain-event',
                    data: {
                        event: ev.type,
                        payload: ev.payload,
                        timestamp: new Date().toISOString(),
                    },
                });
            });
            return () => {
                unsubscribe();
            };
        });
        const heartbeat$ = (0, rxjs_1.interval)(25000).pipe((0, rxjs_1.map)(() => ({
            type: 'heartbeat',
            data: { ok: true, timestamp: new Date().toISOString() },
        })));
        return (0, rxjs_1.merge)(domainStream$, heartbeat$);
    }
};
exports.DomainEventsController = DomainEventsController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Sse)('stream'),
    (0, swagger_1.ApiExcludeEndpoint)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", rxjs_1.Observable)
], DomainEventsController.prototype, "streamEvents", null);
exports.DomainEventsController = DomainEventsController = __decorate([
    (0, common_1.Controller)('events'),
    __metadata("design:paramtypes", [domain_event_bus_service_1.DomainEventBus])
], DomainEventsController);
//# sourceMappingURL=domain-events.controller.js.map