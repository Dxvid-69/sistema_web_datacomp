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
var ShippingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShippingService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const order_status_enum_1 = require("../../../orders/domain/enums/order-status.enum");
const shipping_status_enum_1 = require("../../domain/enums/shipping-status.enum");
const shipping_transition_policy_1 = require("../../domain/policies/shipping-transition.policy");
const shipping_state_machine_1 = require("../../domain/states/shipping-state-machine");
let ShippingService = ShippingService_1 = class ShippingService {
    prisma;
    eventBus;
    logger = new common_1.Logger(ShippingService_1.name);
    encryptionKey;
    constructor(prisma, eventBus) {
        this.prisma = prisma;
        this.eventBus = eventBus;
        const rawKey = process.env.DATA_ENCRYPTION_KEY || 'datacomp_default_secret_key_32b!';
        this.encryptionKey = Buffer.alloc(32);
        Buffer.from(rawKey).copy(this.encryptionKey);
    }
    async getShipping(orderId) {
        const shipping = await this.prisma.shipping.findUnique({
            where: { orderId },
        });
        if (!shipping) {
            throw new domain_exception_1.EntityNotFoundException('Shipping', orderId.toString());
        }
        return {
            orderId: shipping.orderId.toString(),
            deliveryMethod: shipping.deliveryMethod,
            status: shipping.status,
            destinationName: shipping.destinationName,
            destinationDepartment: shipping.destinationDepartment,
            destinationProvince: shipping.destinationProvince ?? undefined,
            destinationDistrict: shipping.destinationDistrict ?? undefined,
            destinationAddress: shipping.destinationAddress,
            destinationPhone: shipping.destinationPhone ?? undefined,
            destinationSchedule: shipping.destinationSchedule ?? undefined,
            shalomOrderNumber: shipping.shalomOrderNumber ?? undefined,
            shalomCode: shipping.shalomCode ?? undefined,
            agencyOriginName: shipping.agencyOriginName ?? undefined,
            agencyHandoverAt: shipping.agencyHandoverAt ?? undefined,
            customerDeliveredAt: shipping.customerDeliveredAt ?? undefined,
            deliveryNote: shipping.deliveryNote ?? undefined,
            deliveryProofUrl: shipping.deliveryProofUrl ?? undefined,
        };
    }
    async startPreparation(orderId, userId) {
        const shipping = await this.prisma.shipping.findUnique({
            where: { orderId },
            include: { order: true },
        });
        if (!shipping)
            throw new domain_exception_1.EntityNotFoundException('Shipping', orderId.toString());
        if (shipping.order.status !== 'CONFIRMADO') {
            throw new domain_exception_1.BusinessRuleViolationException(`Cannot prepare order ${shipping.order.number} because status is ${shipping.order.status} (must be CONFIRMADO)`);
        }
        const canAdvance = shipping_transition_policy_1.ShippingTransitionPolicy.canAdvance(shipping.status, shipping_status_enum_1.ShippingStatus.PREPARING, shipping.deliveryMethod);
        if (!canAdvance) {
            throw new domain_exception_1.BusinessRuleViolationException(`Invalid transition from ${shipping.status} to PREPARANDO`);
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.shipping.update({
                where: { orderId },
                data: { status: shipping_status_enum_1.ShippingStatus.PREPARING },
            });
            await tx.orderEvent.create({
                data: {
                    orderId,
                    userId,
                    origin: 'ADMIN',
                    eventType: 'ENVIO',
                    stateBefore: shipping.status,
                    stateNew: shipping_status_enum_1.ShippingStatus.PREPARING,
                    description: 'El personal de almacén comenzó a preparar el paquete',
                },
            });
        });
        this.eventBus.publish('shipping.status_changed', {
            orderId: orderId.toString(),
            previousStatus: shipping.status,
            newStatus: shipping_status_enum_1.ShippingStatus.PREPARING,
            deliveryMethod: shipping.deliveryMethod,
            userId: userId.toString(),
        });
        return this.getShipping(orderId);
    }
    async markReadyForDispatch(orderId, userId) {
        const shipping = await this.prisma.shipping.findUnique({
            where: { orderId },
            include: { order: true },
        });
        if (!shipping)
            throw new domain_exception_1.EntityNotFoundException('Shipping', orderId.toString());
        const canAdvance = shipping_transition_policy_1.ShippingTransitionPolicy.canAdvance(shipping.status, shipping_status_enum_1.ShippingStatus.READY, shipping.deliveryMethod);
        if (!canAdvance) {
            throw new domain_exception_1.BusinessRuleViolationException(`Invalid transition from ${shipping.status} to LISTO_DESPACHO`);
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.shipping.update({
                where: { orderId },
                data: { status: shipping_status_enum_1.ShippingStatus.READY },
            });
            await tx.orderEvent.create({
                data: {
                    orderId,
                    userId,
                    origin: 'ADMIN',
                    eventType: 'ENVIO',
                    stateBefore: shipping.status,
                    stateNew: shipping_status_enum_1.ShippingStatus.READY,
                    description: shipping.deliveryMethod === order_status_enum_1.DeliveryMethod.RETIRO
                        ? 'Paquete empacado y listo para retiro en sede'
                        : 'Paquete empacado y listo para traslado a Shalom',
                },
            });
        });
        this.eventBus.publish('shipping.status_changed', {
            orderId: orderId.toString(),
            previousStatus: shipping.status,
            newStatus: shipping_status_enum_1.ShippingStatus.READY,
            deliveryMethod: shipping.deliveryMethod,
            userId: userId.toString(),
        });
        return this.getShipping(orderId);
    }
    async handoverToShalom(orderId, dto, userId) {
        const shipping = await this.prisma.shipping.findUnique({
            where: { orderId },
            include: { order: true },
        });
        if (!shipping)
            throw new domain_exception_1.EntityNotFoundException('Shipping', orderId.toString());
        if (shipping.deliveryMethod !== order_status_enum_1.DeliveryMethod.ENVIO) {
            throw new domain_exception_1.BusinessRuleViolationException('Handover to Shalom is strictly allowed only for ENVIO delivery method');
        }
        shipping_state_machine_1.ShippingStateMachine.assertCanAdvance(shipping.status, shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM, shipping.deliveryMethod, {
            shalomOrderNumber: dto.shalomOrderNumber,
            shalomCode: dto.shalomCode,
        });
        const encryptedKey = dto.shalomKey ? this.encrypt(dto.shalomKey) : null;
        await this.prisma.$transaction(async (tx) => {
            await tx.shipping.update({
                where: { orderId },
                data: {
                    status: shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM,
                    shalomOrderNumber: dto.shalomOrderNumber,
                    shalomCode: dto.shalomCode,
                    shalomEncryptedKey: encryptedKey,
                    agencyOriginName: dto.agencyOriginName,
                    agencyHandoverAt: new Date(),
                    agencyHandoverBy: userId,
                },
            });
            await tx.orderEvent.create({
                data: {
                    orderId,
                    userId,
                    origin: 'ADMIN',
                    eventType: 'ENVIO',
                    stateBefore: shipping.status,
                    stateNew: shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM,
                    description: `Paquete entregado a agencia Shalom. Guía/Orden: ${dto.shalomOrderNumber}, Código: ${dto.shalomCode}`,
                },
            });
        });
        this.eventBus.publish('shipping.status_changed', {
            orderId: orderId.toString(),
            previousStatus: shipping.status,
            newStatus: shipping_status_enum_1.ShippingStatus.HANDED_TO_SHALOM,
            deliveryMethod: shipping.deliveryMethod,
            userId: userId.toString(),
        });
        return this.getShipping(orderId);
    }
    async confirmDelivery(orderId, dto, userId) {
        const shipping = await this.prisma.shipping.findUnique({
            where: { orderId },
            include: { order: true },
        });
        if (!shipping)
            throw new domain_exception_1.EntityNotFoundException('Shipping', orderId.toString());
        const canAdvance = shipping_transition_policy_1.ShippingTransitionPolicy.canAdvance(shipping.status, shipping_status_enum_1.ShippingStatus.DELIVERED, shipping.deliveryMethod);
        if (!canAdvance) {
            throw new domain_exception_1.BusinessRuleViolationException(`Invalid transition from ${shipping.status} to ENTREGADO_CLIENTE for method ${shipping.deliveryMethod}`);
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.shipping.update({
                where: { orderId },
                data: {
                    status: shipping_status_enum_1.ShippingStatus.DELIVERED,
                    customerDeliveredAt: new Date(),
                    customerConfirmedBy: userId,
                    deliveryNote: dto.deliveryNote,
                    deliveryProofUrl: dto.deliveryProofUrl,
                },
            });
            await tx.order.update({
                where: { id: orderId },
                data: { status: 'COMPLETADO' },
            });
            await tx.orderEvent.create({
                data: {
                    orderId,
                    userId,
                    origin: 'ADMIN',
                    eventType: 'ENVIO',
                    stateBefore: shipping.status,
                    stateNew: shipping_status_enum_1.ShippingStatus.DELIVERED,
                    description: `Entrega al cliente confirmada. Orden ${shipping.order.number} completada.`,
                },
            });
        });
        this.eventBus.publish('shipping.status_changed', {
            orderId: orderId.toString(),
            previousStatus: shipping.status,
            newStatus: shipping_status_enum_1.ShippingStatus.DELIVERED,
            deliveryMethod: shipping.deliveryMethod,
            userId: userId.toString(),
        });
        return this.getShipping(orderId);
    }
    async listShippings() {
        const rows = await this.prisma.shipping.findMany({
            include: {
                order: {
                    select: {
                        id: true,
                        number: true,
                        status: true,
                        total: true,
                        customer: { select: { name: true } },
                        consignee: true,
                    },
                },
                pickupLocation: true,
                shalomAgency: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 200,
        });
        return rows.map((s) => ({
            orderId: s.orderId.toString(),
            orderNumber: s.order?.number,
            customerName: s.order?.consignee?.fullName || s.order?.customer?.name || 'Cliente',
            deliveryMethod: s.deliveryMethod,
            pickupLocationId: s.pickupLocationId?.toString() ?? null,
            shalomAgencyId: s.shalomAgencyId?.toString() ?? null,
            destinationName: s.destinationName,
            destinationDepartment: s.destinationDepartment,
            destinationProvince: s.destinationProvince,
            destinationDistrict: s.destinationDistrict,
            destinationAddress: s.destinationAddress,
            destinationPhone: s.destinationPhone,
            destinationSchedule: s.destinationSchedule,
            costPayableAtDestination: s.costPayableAtDestination?.toString() ?? null,
            status: s.status,
            shalomOrderNumber: s.shalomOrderNumber,
            shalomCode: s.shalomCode,
            agencyOriginName: s.agencyOriginName,
            agencyHandoverAt: s.agencyHandoverAt?.toISOString() ?? null,
            customerDeliveredAt: s.customerDeliveredAt?.toISOString() ?? null,
            deliveryNote: s.deliveryNote,
            createdAt: s.createdAt.toISOString(),
            updatedAt: s.updatedAt.toISOString(),
        }));
    }
    encrypt(text) {
        const iv = (0, crypto_1.randomBytes)(16);
        const cipher = (0, crypto_1.createCipheriv)('aes-256-cbc', this.encryptionKey, iv);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return `${iv.toString('hex')}:${encrypted}`;
    }
    decrypt(encryptedText) {
        const [ivHex, dataHex] = encryptedText.split(':');
        const iv = Buffer.from(ivHex, 'hex');
        const decipher = (0, crypto_1.createDecipheriv)('aes-256-cbc', this.encryptionKey, iv);
        let decrypted = decipher.update(dataHex, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }
};
exports.ShippingService = ShippingService;
exports.ShippingService = ShippingService = ShippingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        domain_event_bus_service_1.DomainEventBus])
], ShippingService);
//# sourceMappingURL=shipping.service.js.map