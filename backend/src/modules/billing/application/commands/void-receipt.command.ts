import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuditableCommand } from '../../../audit/application/commands/audited-command-bus';
import { ReceiptResponseDto, VoidReceiptRequestDto } from '../../presentation/dto/billing.dto';

/**
 * Patrón GoF: Command (Concrete Command).
 * Encapsula la anulación de un comprobante electrónico junto con la captura
 * automática de estado previo/posterior para auditoría vía `AuditedCommandBus`.
 */
export class VoidReceiptCommand implements AuditableCommand<ReceiptResponseDto> {
  readonly entity = 'comprobantes';
  readonly action = 'ANULAR';

  constructor(
    private readonly prisma: PrismaService,
    private readonly receiptId: bigint,
    private readonly dto: VoidReceiptRequestDto,
    private readonly mapper: (receipt: any) => ReceiptResponseDto,
    readonly userId?: bigint,
  ) {}

  async captureBefore(): Promise<unknown> {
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

  async execute(): Promise<ReceiptResponseDto> {
    const receipt = await this.prisma.receipt.findUnique({
      where: { id: this.receiptId },
      include: { series: true, order: true },
    });

    if (!receipt) {
      throw new EntityNotFoundException('Receipt', this.receiptId.toString());
    }

    if (receipt.status === 'ANULADO') {
      throw new BusinessRuleViolationException('Receipt is already voided');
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

  extractEntityId(result: ReceiptResponseDto): bigint {
    return BigInt(result.id);
  }

  extractAfter(result: ReceiptResponseDto): unknown {
    return {
      id: result.id,
      fullNumber: result.fullNumber,
      status: result.status,
      voidReason: result.voidReason,
      voidedAt: result.voidedAt,
    };
  }
}
