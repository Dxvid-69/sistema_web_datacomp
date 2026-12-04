"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VoidReceiptCommand = void 0;
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
class VoidReceiptCommand {
    prisma;
    receiptId;
    dto;
    mapper;
    userId;
    entity = 'comprobantes';
    action = 'ANULAR';
    constructor(prisma, receiptId, dto, mapper, userId) {
        this.prisma = prisma;
        this.receiptId = receiptId;
        this.dto = dto;
        this.mapper = mapper;
        this.userId = userId;
    }
    async captureBefore() {
        const receipt = await this.prisma.receipt.findUnique({
            where: { id: this.receiptId },
            include: { series: true },
        });
        if (!receipt) {
            return undefined;
        }
        return {
            id: receipt.id.toString(),
            fullNumber: `${receipt.series.series}-${receipt.number.toString().padStart(8, '0')}`,
            status: receipt.status,
            total: receipt.total.toString(),
        };
    }
    async execute() {
        const receipt = await this.prisma.receipt.findUnique({
            where: { id: this.receiptId },
            include: { series: true, order: true },
        });
        if (!receipt) {
            throw new domain_exception_1.EntityNotFoundException('Receipt', this.receiptId.toString());
        }
        if (receipt.status === 'ANULADO') {
            throw new domain_exception_1.BusinessRuleViolationException('Receipt is already voided');
        }
        const updated = await this.prisma.$transaction(async (tx) => {
            const res = await tx.receipt.update({
                where: { id: this.receiptId },
                data: {
                    status: 'ANULADO',
                    voidReason: this.dto.reason,
                    voidedAt: new Date(),
                },
                include: { series: true },
            });
            await tx.orderEvent.create({
                data: {
                    orderId: receipt.orderId,
                    origin: 'ADMIN',
                    eventType: 'PEDIDO',
                    stateNew: receipt.order.status,
                    description: `Comprobante ${receipt.series.series}-${receipt.number.toString().padStart(8, '0')} anulado. Motivo: ${this.dto.reason}`,
                },
            });
            return res;
        });
        return this.mapper(updated);
    }
    extractEntityId(result) {
        return BigInt(result.id);
    }
    extractAfter(result) {
        return {
            id: result.id,
            fullNumber: result.fullNumber,
            status: result.status,
            voidReason: result.voidReason,
            voidedAt: result.voidedAt,
        };
    }
}
exports.VoidReceiptCommand = VoidReceiptCommand;
//# sourceMappingURL=void-receipt.command.js.map