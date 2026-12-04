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
exports.SettingsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const store_settings_memento_1 = require("../../domain/memento/store-settings.memento");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
let SettingsService = class SettingsService {
    prisma;
    historyCaretaker;
    eventBus;
    constructor(prisma, historyCaretaker, eventBus) {
        this.prisma = prisma;
        this.historyCaretaker = historyCaretaker;
        this.eventBus = eventBus;
    }
    async getSettings() {
        const setting = await this.prisma.storeSetting.findUnique({
            where: { id: 1 },
        });
        if (!setting) {
            throw new common_1.NotFoundException('Configuración de la tienda no inicializada.');
        }
        return this.toResponse(setting);
    }
    async updateSettings(dto) {
        const current = await this.prisma.storeSetting.findUnique({ where: { id: 1 } });
        if (current) {
            this.historyCaretaker.save({
                name: current.name,
                businessName: current.businessName,
                ruc: current.ruc,
                contactEmail: current.contactEmail,
                phone: current.phone,
                address: current.address,
                taxPercentage: current.taxPercentage.toString(),
                logoUrl: current.logoUrl,
                status: current.status,
            });
        }
        const setting = await this.prisma.storeSetting.update({
            where: { id: 1 },
            data: {
                name: dto.name?.trim(),
                businessName: dto.businessName?.trim(),
                ruc: dto.ruc?.trim(),
                contactEmail: dto.contactEmail?.trim(),
                phone: dto.phone?.trim(),
                address: dto.address?.trim(),
                taxPercentage: dto.taxPercentage !== undefined ? new client_1.Prisma.Decimal(dto.taxPercentage) : undefined,
                logoUrl: dto.logoUrl?.trim(),
                status: dto.status,
            },
        });
        this.eventBus?.publish('settings.updated', { updatedAt: new Date().toISOString() });
        return this.toResponse(setting);
    }
    getSettingsHistory() {
        return this.historyCaretaker.listHistory();
    }
    async restoreLastSnapshot() {
        const memento = this.historyCaretaker.popLatest();
        if (!memento) {
            throw new common_1.NotFoundException('No existe un snapshot previo de configuración para restaurar.');
        }
        const prev = memento.getState();
        const restored = await this.prisma.storeSetting.update({
            where: { id: 1 },
            data: {
                name: prev.name,
                businessName: prev.businessName,
                ruc: prev.ruc,
                contactEmail: prev.contactEmail,
                phone: prev.phone,
                address: prev.address,
                taxPercentage: new client_1.Prisma.Decimal(prev.taxPercentage),
                logoUrl: prev.logoUrl,
                status: prev.status,
            },
        });
        this.eventBus?.publish('settings.updated', { updatedAt: new Date().toISOString() });
        return this.toResponse(restored);
    }
    toResponse(s) {
        return {
            id: s.id,
            name: s.name,
            slug: s.slug,
            businessName: s.businessName,
            ruc: s.ruc,
            contactEmail: s.contactEmail,
            phone: s.phone,
            address: s.address,
            currency: s.currency,
            timezone: s.timezone,
            taxPercentage: s.taxPercentage.toString(),
            logoUrl: s.logoUrl,
            status: s.status,
        };
    }
};
exports.SettingsService = SettingsService;
exports.SettingsService = SettingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Optional)()),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        store_settings_memento_1.ConfigHistoryCaretaker,
        domain_event_bus_service_1.DomainEventBus])
], SettingsService);
//# sourceMappingURL=settings.service.js.map