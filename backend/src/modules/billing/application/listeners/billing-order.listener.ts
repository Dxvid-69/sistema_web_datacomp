import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { BillingService } from '../services/billing.service';

/**
 * Patrón GoF: Observer (Concrete Observer).
 * Emite automáticamente el comprobante electrónico (Boleta o Factura)
 * en cuanto un pedido queda pagado y confirmado (`order.paid`).
 */
@Injectable()
export class BillingOrderListener implements OnModuleInit {
  private readonly logger = new Logger(BillingOrderListener.name);

  constructor(
    private readonly eventBus: DomainEventBus,
    private readonly billingService: BillingService,
  ) {}

  onModuleInit(): void {
    this.eventBus.subscribe('order.paid', async (ev) => {
      try {
        const receipt = await this.billingService.issueReceipt({ orderId: ev.orderId });
        this.logger.log(
          `Comprobante ${receipt.fullNumber} emitido automáticamente para el pedido ${ev.orderNumber}`,
        );
      } catch (err: any) {
        const msg = String(err?.message || err);
        if (msg.includes('already exists')) {
          return;
        }
        this.logger.warn(
          `No se pudo emitir comprobante automático para pedido ${ev.orderNumber}: ${msg}`,
        );
      }
    });
  }
}
