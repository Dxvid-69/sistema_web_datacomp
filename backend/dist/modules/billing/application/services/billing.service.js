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
exports.BillingService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
const receipt_issuer_factory_1 = require("../../domain/factories/receipt-issuer.factory");
const audited_command_bus_1 = require("../../../audit/application/commands/audited-command-bus");
const void_receipt_command_1 = require("../commands/void-receipt.command");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const RECEIPT_DETAIL_INCLUDE = {
    series: true,
    order: {
        select: {
            number: true,
            billing: true,
            shipping: {
                select: {
                    destinationAddress: true,
                    destinationDepartment: true,
                    destinationProvince: true,
                    destinationDistrict: true,
                },
            },
            details: {
                orderBy: { id: 'asc' },
            },
            payments: {
                orderBy: { createdAt: 'desc' },
                take: 1,
                select: {
                    cardBrand: true,
                    cardLast4: true,
                    status: true,
                },
            },
        },
    },
};
let BillingService = class BillingService {
    prisma;
    receiptIssuerFactory;
    eventBus;
    commandBus;
    constructor(prisma, receiptIssuerFactory, eventBus, commandBus) {
        this.prisma = prisma;
        this.receiptIssuerFactory = receiptIssuerFactory;
        this.eventBus = eventBus;
        this.commandBus = commandBus;
    }
    async issueReceipt(dto) {
        const orderId = BigInt(dto.orderId);
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                billing: true,
                receipts: true,
            },
        });
        if (!order) {
            throw new domain_exception_1.EntityNotFoundException('Order', dto.orderId);
        }
        if (order.status !== 'CONFIRMADO' && order.status !== 'COMPLETADO') {
            throw new domain_exception_1.BusinessRuleViolationException(`Cannot issue receipt for order in ${order.status} status. Order must be CONFIRMADO or COMPLETADO.`);
        }
        if (!order.billing) {
            throw new domain_exception_1.BusinessRuleViolationException('Order does not have billing details');
        }
        const activeReceipt = order.receipts.find((r) => r.status === 'EMITIDO');
        if (activeReceipt) {
            throw new domain_exception_1.BusinessRuleViolationException(`An active receipt already exists for Order ${order.number}`);
        }
        let series;
        if (dto.seriesId) {
            series = await this.prisma.receiptSeries.findUnique({
                where: { id: BigInt(dto.seriesId) },
            });
            if (!series || !series.active) {
                throw new domain_exception_1.BusinessRuleViolationException('Specified series is inactive or does not exist');
            }
        }
        else {
            const requiredType = order.billing.receiptType;
            series = await this.prisma.receiptSeries.findFirst({
                where: { type: requiredType, active: true },
                orderBy: { id: 'asc' },
            });
            if (!series) {
                throw new domain_exception_1.BusinessRuleViolationException(`No active series found for receipt type ${requiredType}`);
            }
        }
        const issuer = this.receiptIssuerFactory.create(series.type);
        issuer.validateCustomerDocument(order.billing.documentType, order.billing.documentNumber, order.billing.taxAddress);
        const storeSetting = await this.prisma.storeSetting.findUnique({ where: { id: 1 } });
        const issuerName = storeSetting?.businessName || storeSetting?.name || 'DATACOMP PERU S.A.C.';
        const issuerRuc = storeSetting?.ruc || '20601248911';
        const createdReceipt = await this.prisma.$transaction(async (tx) => {
            const numResult = await tx.$queryRaw `
        SELECT asignar_numero_comprobante(${series.id}::bigint) as asignar_numero_comprobante
      `;
            const nextNumber = numResult[0].asignar_numero_comprobante;
            const receipt = await tx.receipt.create({
                data: {
                    orderId: order.id,
                    seriesId: series.id,
                    number: nextNumber,
                    issuerName,
                    issuerRuc,
                    customerName: order.billing.legalName,
                    customerDocumentType: order.billing.documentType,
                    customerDocument: order.billing.documentNumber,
                    customerAddress: order.billing.taxAddress,
                    currency: order.currency,
                    subtotal: order.subtotal,
                    discount: order.discount,
                    tax: order.tax,
                    total: order.total,
                    status: 'EMITIDO',
                },
                include: { series: true },
            });
            await tx.orderEvent.create({
                data: {
                    orderId: order.id,
                    origin: 'ADMIN',
                    eventType: 'PEDIDO',
                    stateNew: order.status,
                    description: `Comprobante emitido: ${series.series}-${nextNumber.toString().padStart(8, '0')}`,
                },
            });
            return receipt;
        });
        const mapped = this.mapToResponse(createdReceipt);
        this.eventBus.publish('receipt.issued', {
            receiptId: mapped.id,
            orderId: mapped.orderId,
            fullNumber: mapped.fullNumber,
            receiptType: series.type,
            total: mapped.total,
        });
        return mapped;
    }
    async voidReceipt(receiptId, dto) {
        const command = new void_receipt_command_1.VoidReceiptCommand(this.prisma, receiptId, dto, (receipt) => this.mapToResponse(receipt));
        const mapped = await this.commandBus.execute(command);
        this.eventBus.publish('receipt.voided', {
            receiptId: mapped.id,
            orderId: mapped.orderId,
            fullNumber: mapped.fullNumber,
            reason: dto.reason,
        });
        return mapped;
    }
    async listReceipts() {
        const [receipts, storeSetting] = await Promise.all([
            this.prisma.receipt.findMany({
                include: RECEIPT_DETAIL_INCLUDE,
                orderBy: [{ issuedAt: 'desc' }, { id: 'desc' }],
                take: 200,
            }),
            this.prisma.storeSetting.findUnique({ where: { id: 1 } }),
        ]);
        return receipts.map((r) => this.mapToResponse(r, storeSetting));
    }
    async listSeries() {
        const series = await this.prisma.receiptSeries.findMany({
            orderBy: { id: 'desc' },
        });
        return series.map((s) => ({
            id: s.id.toString(),
            type: s.type,
            series: s.series,
            nextNumber: s.nextNumber.toString(),
            active: s.active,
        }));
    }
    async createSeries(dto) {
        const created = await this.prisma.receiptSeries.create({
            data: {
                type: dto.type.toUpperCase(),
                series: dto.series.toUpperCase(),
                nextNumber: BigInt(dto.nextNumber ?? 1),
                active: true,
            },
        });
        return {
            id: created.id.toString(),
            type: created.type,
            series: created.series,
            nextNumber: created.nextNumber.toString(),
            active: created.active,
        };
    }
    async updateSeries(id, dto) {
        const updated = await this.prisma.receiptSeries.update({
            where: { id },
            data: {
                active: dto.active,
                nextNumber: dto.nextNumber !== undefined ? BigInt(dto.nextNumber) : undefined,
            },
        });
        return {
            id: updated.id.toString(),
            type: updated.type,
            series: updated.series,
            nextNumber: updated.nextNumber.toString(),
            active: updated.active,
        };
    }
    async getReceiptById(receiptId) {
        const [receipt, storeSetting] = await Promise.all([
            this.prisma.receipt.findUnique({
                where: { id: receiptId },
                include: RECEIPT_DETAIL_INCLUDE,
            }),
            this.prisma.storeSetting.findUnique({ where: { id: 1 } }),
        ]);
        if (!receipt) {
            throw new domain_exception_1.EntityNotFoundException('Receipt', receiptId.toString());
        }
        return this.mapToResponse(receipt, storeSetting);
    }
    async getReceiptsByOrder(orderId) {
        const [receipts, storeSetting] = await Promise.all([
            this.prisma.receipt.findMany({
                where: { orderId },
                include: RECEIPT_DETAIL_INCLUDE,
                orderBy: [{ issuedAt: 'desc' }, { id: 'desc' }],
            }),
            this.prisma.storeSetting.findUnique({ where: { id: 1 } }),
        ]);
        return receipts.map((r) => this.mapToResponse(r, storeSetting));
    }
    mapToResponse(receipt, storeSetting) {
        const padded = receipt.number.toString().padStart(8, '0');
        const fullNumber = `${receipt.series.series}-${padded}`;
        const order = receipt.order;
        const shippingParts = [
            order?.shipping?.destinationAddress,
            order?.shipping?.destinationDistrict,
            order?.shipping?.destinationProvince,
            order?.shipping?.destinationDepartment,
        ].filter((part) => Boolean(part && String(part).trim()));
        const resolvedCustomerAddress = receipt.customerAddress ||
            order?.billing?.taxAddress ||
            (shippingParts.length > 0 ? shippingParts.join(', ') : undefined);
        const lastPayment = Array.isArray(order?.payments) && order.payments.length > 0 ? order.payments[0] : null;
        const paymentMethod = lastPayment?.cardBrand
            ? `Tarjeta ${String(lastPayment.cardBrand).toUpperCase()}${lastPayment.cardLast4 ? ` •••• ${lastPayment.cardLast4}` : ''}`
            : 'Pago en Línea / Contado';
        const items = Array.isArray(order?.details)
            ? order.details.map((d) => {
                const totalNum = Number(d.total ?? 0);
                const taxNum = Number(d.tax ?? 0);
                const lineSubtotal = taxNum > 0
                    ? Math.max(0, totalNum - taxNum)
                    : Number((totalNum / 1.18).toFixed(2));
                const lineTax = taxNum > 0 ? taxNum : Number(Math.max(0, totalNum - lineSubtotal).toFixed(2));
                return {
                    id: d.id.toString(),
                    productSku: d.productSku,
                    description: d.productName,
                    unitMeasure: 'UND',
                    quantity: Number(d.quantity),
                    unitPrice: Number(d.unitPrice ?? 0).toFixed(2),
                    discount: Number(d.discount ?? 0).toFixed(2),
                    subtotal: lineSubtotal.toFixed(2),
                    tax: lineTax.toFixed(2),
                    total: totalNum.toFixed(2),
                };
            })
            : [];
        const issuerRuc = receipt.issuerRuc || storeSetting?.ruc || '20601248911';
        const hashPayload = [
            issuerRuc,
            receipt.series.type,
            receipt.series.series,
            padded,
            receipt.tax.toString(),
            receipt.total.toString(),
            new Date(receipt.issuedAt).toISOString().slice(0, 10),
            receipt.customerDocumentType,
            receipt.customerDocument,
        ].join('|');
        const hashCode = (0, crypto_1.createHash)('sha256').update(hashPayload).digest('base64').slice(0, 28) + '=';
        return {
            id: receipt.id.toString(),
            orderId: receipt.orderId.toString(),
            orderNumber: order?.number,
            series: receipt.series.series,
            seriesType: receipt.series.type,
            number: receipt.number.toString(),
            fullNumber,
            issuerName: storeSetting?.businessName || receipt.issuerName || 'DATACOMP PERU S.A.C.',
            issuerRuc,
            issuerAddress: storeSetting?.address ||
                'Av. Garcilaso de la Vega 1348, CyberPlaza Int. 2B-108, Cercado de Lima',
            issuerPhone: storeSetting?.phone || '+51 1 424-8900',
            issuerEmail: storeSetting?.contactEmail || 'contacto@datacomp.pe',
            customerName: receipt.customerName,
            customerDocumentType: receipt.customerDocumentType,
            customerDocument: receipt.customerDocument,
            customerAddress: resolvedCustomerAddress,
            paymentMethod,
            currency: receipt.currency,
            subtotal: receipt.subtotal.toString(),
            discount: receipt.discount.toString(),
            tax: receipt.tax.toString(),
            total: receipt.total.toString(),
            status: receipt.status,
            issuedAt: receipt.issuedAt,
            hashCode,
            items,
            voidReason: receipt.voidReason ?? undefined,
            voidedAt: receipt.voidedAt ?? undefined,
        };
    }
};
exports.BillingService = BillingService;
exports.BillingService = BillingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        receipt_issuer_factory_1.ReceiptIssuerFactory,
        domain_event_bus_service_1.DomainEventBus,
        audited_command_bus_1.AuditedCommandBus])
], BillingService);
//# sourceMappingURL=billing.service.js.map