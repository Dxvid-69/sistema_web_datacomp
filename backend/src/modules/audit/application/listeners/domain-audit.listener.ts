import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { AuditService } from '../services/audit.service';

/**
 * Patrón GoF: Observer (Concrete Observer).
 * Reacciona a eventos de dominio emitidos por Billing, Shipping y Orders
 * registrando trazabilidad en `auditorias` sin acoplamiento directo.
 */
@Injectable()
export class DomainAuditListener implements OnModuleInit {
  private readonly logger = new Logger(DomainAuditListener.name);

  constructor(
    private readonly eventBus: DomainEventBus,
    private readonly auditService: AuditService,
  ) {}

  onModuleInit(): void {
    this.eventBus.subscribe('receipt.issued', async (ev) => {
      await this.safeAudit('comprobantes', BigInt(ev.receiptId), 'EMITIR', undefined, ev);
    });

    this.eventBus.subscribe('order.paid', async (ev) => {
      await this.safeAudit('pedidos', BigInt(ev.orderId), 'PAGO_CONFIRMADO', undefined, ev);
    });

    this.eventBus.subscribe('stock.low', async (ev) => {
      await this.safeAudit('inventarios', BigInt(ev.productId), 'ALERTA_STOCK_BAJO', undefined, ev);
    });

    this.eventBus.subscribe('shipping.status_changed', async (ev) => {
      await this.safeAudit(
        'envios',
        BigInt(ev.orderId),
        'CAMBIO_ESTADO',
        { status: ev.previousStatus },
        { status: ev.newStatus, deliveryMethod: ev.deliveryMethod },
        ev.userId ? BigInt(ev.userId) : undefined,
      );
    });
  }

  private async safeAudit(
    entity: string,
    entityId: bigint,
    action: string,
    before?: unknown,
    after?: unknown,
    userId?: bigint,
  ): Promise<void> {
    try {
      await this.auditService.log(entity, entityId, action, before, after, userId);
    } catch (err) {
      this.logger.warn(
        `No se pudo registrar auditoría automática (${entity}/${action}): ${(err as Error)?.message}`,
      );
    }
  }
}
