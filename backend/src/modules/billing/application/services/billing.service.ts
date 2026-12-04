import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { ReceiptIssuerFactory } from '../../domain/factories/receipt-issuer.factory';
import { AuditedCommandBus } from '../../../audit/application/commands/audited-command-bus';
import { VoidReceiptCommand } from '../commands/void-receipt.command';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  IssueReceiptRequestDto,
  ReceiptItemResponseDto,
  ReceiptResponseDto,
  VoidReceiptRequestDto,
} from '../../presentation/dto/billing.dto';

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
        orderBy: { id: 'asc' as const },
      },
      payments: {
        orderBy: { createdAt: 'desc' as const },
        take: 1,
        select: {
          cardBrand: true,
          cardLast4: true,
          status: true,
        },
      },
    },
  },
} as const;

@Injectable()
export class BillingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly receiptIssuerFactory: ReceiptIssuerFactory,
    private readonly eventBus: DomainEventBus,
    private readonly commandBus: AuditedCommandBus,
  ) {}

  async issueReceipt(dto: IssueReceiptRequestDto): Promise<ReceiptResponseDto> {
    const orderId = BigInt(dto.orderId);

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        billing: true,
        receipts: true,
      },
    });

    if (!order) {
      throw new EntityNotFoundException('Order', dto.orderId);
    }

    if (order.status !== 'CONFIRMADO' && order.status !== 'COMPLETADO') {
      throw new BusinessRuleViolationException(
        `Cannot issue receipt for order in ${order.status} status. Order must be CONFIRMADO or COMPLETADO.`,
      );
    }

    if (!order.billing) {
      throw new BusinessRuleViolationException('Order does not have billing details');
    }

    // Check if an active receipt already exists
    const activeReceipt = order.receipts.find((r) => r.status === 'EMITIDO');
    if (activeReceipt) {
      throw new BusinessRuleViolationException(
        `An active receipt already exists for Order ${order.number}`,
      );
    }

    // Determine series
    let series;
    if (dto.seriesId) {
      series = await this.prisma.receiptSeries.findUnique({
        where: { id: BigInt(dto.seriesId) },
      });
      if (!series || !series.active) {
        throw new BusinessRuleViolationException('Specified series is inactive or does not exist');
      }
    } else {
      const requiredType = order.billing.receiptType; // BOLETA or FACTURA
      series = await this.prisma.receiptSeries.findFirst({
        where: { type: requiredType, active: true },
        orderBy: { id: 'asc' },
      });
      if (!series) {
        throw new BusinessRuleViolationException(
          `No active series found for receipt type ${requiredType}`,
        );
      }
    }

    const issuer = this.receiptIssuerFactory.create(series.type);
    issuer.validateCustomerDocument(
      order.billing.documentType,
      order.billing.documentNumber,
      order.billing.taxAddress,
    );

    // Fetch store configuration for issuer details
    const storeSetting = await this.prisma.storeSetting.findUnique({ where: { id: 1 } });
    const issuerName = storeSetting?.businessName || storeSetting?.name || 'DATACOMP PERU S.A.C.';
    const issuerRuc = storeSetting?.ruc || '20601248911';

    const createdReceipt = await this.prisma.$transaction(async (tx) => {
      // Call native SQL function to atomically get next sequential number
      const numResult = await tx.$queryRaw<{ asignar_numero_comprobante: bigint }[]>`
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
          customerName: order.billing!.legalName,
          customerDocumentType: order.billing!.documentType,
          customerDocument: order.billing!.documentNumber,
          customerAddress: order.billing!.taxAddress,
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

  async voidReceipt(receiptId: bigint, dto: VoidReceiptRequestDto): Promise<ReceiptResponseDto> {
    const command = new VoidReceiptCommand(
      this.prisma,
      receiptId,
      dto,
      (receipt) => this.mapToResponse(receipt),
    );
    const mapped = await this.commandBus.execute(command);

    this.eventBus.publish('receipt.voided', {
      receiptId: mapped.id,
      orderId: mapped.orderId,
      fullNumber: mapped.fullNumber,
      reason: dto.reason,
    });

    return mapped;
  }

  async listReceipts(): Promise<ReceiptResponseDto[]> {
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

  async createSeries(dto: { type: string; series: string; nextNumber?: number }) {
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

  async updateSeries(id: bigint, dto: { active?: boolean; nextNumber?: number }) {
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

  async getReceiptById(receiptId: bigint): Promise<ReceiptResponseDto> {
    const [receipt, storeSetting] = await Promise.all([
      this.prisma.receipt.findUnique({
        where: { id: receiptId },
        include: RECEIPT_DETAIL_INCLUDE,
      }),
      this.prisma.storeSetting.findUnique({ where: { id: 1 } }),
    ]);

    if (!receipt) {
      throw new EntityNotFoundException('Receipt', receiptId.toString());
    }

    return this.mapToResponse(receipt, storeSetting);
  }

  async getReceiptsByOrder(orderId: bigint): Promise<ReceiptResponseDto[]> {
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

  private mapToResponse(receipt: any, storeSetting?: any): ReceiptResponseDto {
    const padded = receipt.number.toString().padStart(8, '0');
    const fullNumber = `${receipt.series.series}-${padded}`;
    const order = receipt.order;

    const shippingParts = [
      order?.shipping?.destinationAddress,
      order?.shipping?.destinationDistrict,
      order?.shipping?.destinationProvince,
      order?.shipping?.destinationDepartment,
    ].filter((part): part is string => Boolean(part && String(part).trim()));

    const resolvedCustomerAddress =
      receipt.customerAddress ||
      order?.billing?.taxAddress ||
      (shippingParts.length > 0 ? shippingParts.join(', ') : undefined);

    const lastPayment = Array.isArray(order?.payments) && order.payments.length > 0 ? order.payments[0] : null;
    const paymentMethod = lastPayment?.cardBrand
      ? `Tarjeta ${String(lastPayment.cardBrand).toUpperCase()}${lastPayment.cardLast4 ? ` •••• ${lastPayment.cardLast4}` : ''}`
      : 'Pago en Línea / Contado';

    const items: ReceiptItemResponseDto[] = Array.isArray(order?.details)
      ? order.details.map((d: any) => {
          const totalNum = Number(d.total ?? 0);
          const taxNum = Number(d.tax ?? 0);
          const lineSubtotal =
            taxNum > 0
              ? Math.max(0, totalNum - taxNum)
              : Number((totalNum / 1.18).toFixed(2));
          const lineTax =
            taxNum > 0 ? taxNum : Number(Math.max(0, totalNum - lineSubtotal).toFixed(2));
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
    const hashCode = createHash('sha256').update(hashPayload).digest('base64').slice(0, 28) + '=';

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
      issuerAddress:
        storeSetting?.address ||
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
}
