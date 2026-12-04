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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const paginated_response_dto_1 = require("../../../../shared/presentation/dto/paginated.response.dto");
const stock_reservation_port_1 = require("../../../inventory/application/ports/outbound/stock-reservation.port");
let OrdersService = class OrdersService {
    prisma;
    stockReservationPort;
    constructor(prisma, stockReservationPort) {
        this.prisma = prisma;
        this.stockReservationPort = stockReservationPort;
    }
    async getOrderById(orderId, customerId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                details: {
                    include: {
                        product: {
                            select: {
                                imageUrl: true,
                                brand: { select: { name: true } },
                            },
                        },
                    },
                },
                billing: true,
                consignee: true,
                shipping: true,
                receipts: {
                    orderBy: { issuedAt: 'desc' },
                    take: 1,
                    include: { series: true },
                },
                events: { orderBy: { occurredAt: 'desc' } },
            },
        });
        if (!order) {
            throw new domain_exception_1.EntityNotFoundException('Order', orderId.toString());
        }
        if (customerId && order.customerId !== customerId) {
            throw new domain_exception_1.ForbiddenException('You do not have permission to view this order');
        }
        return this.mapToResponse(order);
    }
    async listMyOrders(customerId, query) {
        const where = { customerId };
        if (query.status) {
            where.status = query.status;
        }
        const [total, items] = await Promise.all([
            this.prisma.order.count({ where }),
            this.prisma.order.findMany({
                where,
                skip: query.skip,
                take: query.limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    details: {
                        include: {
                            product: {
                                select: {
                                    imageUrl: true,
                                    brand: { select: { name: true } },
                                },
                            },
                        },
                    },
                    shipping: true,
                    consignee: true,
                    billing: true,
                    receipts: {
                        orderBy: { issuedAt: 'desc' },
                        take: 1,
                        include: { series: true },
                    },
                },
            }),
        ]);
        const mapped = items.map((o) => {
            const receipt = o.receipts?.[0];
            const invoiceNumber = receipt
                ? `${receipt.series?.series || 'B001'}-${String(receipt.number).padStart(7, '0')}`
                : undefined;
            return {
                id: o.id.toString(),
                number: o.number,
                status: o.status,
                currency: o.currency,
                subtotal: o.subtotal.toString(),
                discount: o.discount.toString(),
                shippingCost: o.shippingCost.toString(),
                total: o.total.toString(),
                totalItems: o.details.reduce((acc, d) => acc + d.quantity, 0),
                createdAt: o.createdAt,
                invoiceNumber,
                shipping: o.shipping
                    ? {
                        deliveryMethod: o.shipping.deliveryMethod,
                        status: o.shipping.status,
                        destinationName: o.shipping.destinationName,
                        destinationDepartment: o.shipping.destinationDepartment,
                        destinationProvince: o.shipping.destinationProvince ?? undefined,
                        destinationDistrict: o.shipping.destinationDistrict ?? undefined,
                        destinationAddress: o.shipping.destinationAddress,
                        destinationPhone: o.shipping.destinationPhone ?? undefined,
                        shalomOrderNumber: o.shipping.shalomOrderNumber ?? undefined,
                        shalomCode: o.shipping.shalomCode ?? undefined,
                    }
                    : undefined,
                consignee: o.consignee
                    ? {
                        fullName: o.consignee.fullName,
                        documentType: o.consignee.documentType,
                        documentNumber: o.consignee.documentNumber,
                        phone: o.consignee.phone,
                    }
                    : undefined,
                details: o.details.map((d) => ({
                    id: d.id.toString(),
                    productId: d.productId.toString(),
                    productSku: d.productSku,
                    productName: d.productName,
                    imageUrl: d.product?.imageUrl ?? null,
                    brand: d.product?.brand?.name ?? 'DataComp',
                    quantity: d.quantity,
                    unitPrice: d.unitPrice.toString(),
                    total: d.total.toString(),
                })),
            };
        });
        return new paginated_response_dto_1.PaginatedResponseDto(mapped, total, query.page, query.limit);
    }
    async listAllOrders(query) {
        const where = {};
        if (query.status) {
            where.status = query.status;
        }
        const [total, items] = await Promise.all([
            this.prisma.order.count({ where }),
            this.prisma.order.findMany({
                where,
                skip: query.skip,
                take: query.limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    customer: true,
                    details: true,
                    shipping: true,
                    billing: true,
                    payments: { orderBy: { createdAt: 'desc' }, take: 1 },
                },
            }),
        ]);
        const mapped = items.map((o) => ({
            id: o.id.toString(),
            number: o.number,
            status: o.status,
            currency: o.currency,
            subtotal: o.subtotal.toString(),
            discount: o.discount.toString(),
            shippingCost: o.shippingCost.toString(),
            tax: o.tax.toString(),
            total: o.total.toString(),
            totalItems: o.details.reduce((acc, d) => acc + d.quantity, 0),
            createdAt: o.createdAt,
            customer: o.customer
                ? {
                    id: o.customer.id.toString(),
                    name: o.customer.name,
                    email: o.customer.email,
                    phone: o.customer.phone,
                    documentType: o.customer.documentType,
                    documentNumber: o.customer.documentNumber,
                }
                : undefined,
            billing: o.billing
                ? {
                    receiptType: o.billing.receiptType,
                    documentType: o.billing.documentType,
                    documentNumber: o.billing.documentNumber,
                    legalName: o.billing.legalName,
                    phone: o.billing.phone,
                    email: o.billing.email,
                    taxAddress: o.billing.taxAddress,
                }
                : undefined,
            shipping: o.shipping
                ? {
                    deliveryMethod: o.shipping.deliveryMethod,
                    status: o.shipping.status,
                    destinationName: o.shipping.destinationName,
                    destinationDepartment: o.shipping.destinationDepartment,
                    destinationProvince: o.shipping.destinationProvince,
                    destinationDistrict: o.shipping.destinationDistrict,
                    destinationAddress: o.shipping.destinationAddress,
                    destinationPhone: o.shipping.destinationPhone,
                    shalomOrderNumber: o.shipping.shalomOrderNumber,
                    shalomCode: o.shipping.shalomCode,
                }
                : undefined,
            payment: o.payments[0]
                ? {
                    id: o.payments[0].id.toString(),
                    status: o.payments[0].status,
                    cardBrand: o.payments[0].cardBrand,
                    cardLast4: o.payments[0].cardLast4,
                }
                : undefined,
            details: o.details.map((d) => ({
                id: d.id.toString(),
                productId: d.productId.toString(),
                productSku: d.productSku,
                productName: d.productName,
                quantity: d.quantity,
                unitPrice: d.unitPrice.toString(),
                total: d.total.toString(),
            })),
        }));
        return new paginated_response_dto_1.PaginatedResponseDto(mapped, total, query.page, query.limit);
    }
    async updateOrderStatus(orderId, newStatus, userId) {
        if (newStatus === 'CANCELADO') {
            return this.cancelOrder(orderId, 'Cancelado desde panel administrativo', userId);
        }
        const order = await this.prisma.order.findUnique({ where: { id: orderId } });
        if (!order) {
            throw new domain_exception_1.EntityNotFoundException('Order', orderId.toString());
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.order.update({
                where: { id: order.id },
                data: { status: newStatus },
            });
            await tx.orderEvent.create({
                data: {
                    orderId: order.id,
                    userId,
                    origin: 'ADMIN',
                    eventType: 'PEDIDO',
                    stateBefore: order.status,
                    stateNew: newStatus,
                    description: `Estado actualizado a ${newStatus} desde panel administrativo`,
                },
            });
        });
        return this.getOrderById(orderId);
    }
    async cancelOrder(orderId, reason, userId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { details: true },
        });
        if (!order) {
            throw new domain_exception_1.EntityNotFoundException('Order', orderId.toString());
        }
        if (order.status === 'CANCELADO' || order.status === 'COMPLETADO') {
            throw new domain_exception_1.BusinessRuleViolationException(`Cannot cancel order in ${order.status} status`);
        }
        await this.prisma.$transaction(async (tx) => {
            if (order.status === 'PENDIENTE') {
                for (const detail of order.details) {
                    try {
                        await this.stockReservationPort.release(order.id, detail.productId, tx);
                    }
                    catch {
                    }
                }
            }
            await tx.order.update({
                where: { id: order.id },
                data: { status: 'CANCELADO' },
            });
            await tx.orderEvent.create({
                data: {
                    orderId: order.id,
                    userId,
                    origin: userId ? 'ADMIN' : 'CLIENTE',
                    eventType: 'PEDIDO',
                    stateBefore: order.status,
                    stateNew: 'CANCELADO',
                    description: reason,
                },
            });
        });
        return this.getOrderById(orderId);
    }
    mapToResponse(order) {
        const receipt = order.receipts?.[0];
        const invoiceNumber = receipt
            ? `${receipt.series?.series || 'B001'}-${String(receipt.number).padStart(7, '0')}`
            : undefined;
        return {
            id: order.id.toString(),
            number: order.number,
            status: order.status,
            currency: order.currency,
            subtotal: order.subtotal.toString(),
            discount: order.discount.toString(),
            shippingCost: order.shippingCost.toString(),
            tax: order.tax.toString(),
            total: order.total.toString(),
            reservationExpiresAt: order.reservationExpiresAt,
            customerNotes: order.customerNotes,
            createdAt: order.createdAt,
            ...(invoiceNumber ? { invoiceNumber } : {}),
            details: order.details.map((d) => ({
                id: d.id.toString(),
                productId: d.productId.toString(),
                productSku: d.productSku,
                productName: d.productName,
                imageUrl: d.product?.imageUrl ?? null,
                brand: d.product?.brand?.name ?? 'DataComp',
                quantity: d.quantity,
                unitPrice: d.unitPrice.toString(),
                discountPercentage: d.discountPercentage.toString(),
                discount: d.discount.toString(),
                tax: d.tax.toString(),
                total: d.total.toString(),
            })),
            billing: order.billing
                ? {
                    receiptType: order.billing.receiptType,
                    documentType: order.billing.documentType,
                    documentNumber: order.billing.documentNumber,
                    legalName: order.billing.legalName,
                    phone: order.billing.phone,
                    email: order.billing.email,
                    taxAddress: order.billing.taxAddress,
                }
                : undefined,
            consignee: order.consignee
                ? {
                    fullName: order.consignee.fullName,
                    documentType: order.consignee.documentType,
                    documentNumber: order.consignee.documentNumber,
                    phone: order.consignee.phone,
                }
                : undefined,
            shipping: order.shipping
                ? {
                    deliveryMethod: order.shipping.deliveryMethod,
                    status: order.shipping.status,
                    destinationName: order.shipping.destinationName,
                    destinationDepartment: order.shipping.destinationDepartment,
                    destinationProvince: order.shipping.destinationProvince,
                    destinationDistrict: order.shipping.destinationDistrict,
                    destinationAddress: order.shipping.destinationAddress,
                    destinationPhone: order.shipping.destinationPhone,
                    shalomOrderNumber: order.shipping.shalomOrderNumber,
                    shalomCode: order.shipping.shalomCode,
                }
                : undefined,
            events: (order.events || []).map((e) => ({
                id: e.id.toString(),
                origin: e.origin,
                eventType: e.eventType,
                stateBefore: e.stateBefore,
                stateNew: e.stateNew,
                description: e.description,
                occurredAt: e.occurredAt,
            })),
        };
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(stock_reservation_port_1.STOCK_RESERVATION_PORT)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object])
], OrdersService);
//# sourceMappingURL=orders.service.js.map