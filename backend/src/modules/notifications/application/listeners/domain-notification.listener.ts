import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { NotificationsService } from '../services/notifications.service';
import { EmailService } from '../services/email.service';

/**
 * Patrón GoF: Observer (Concrete Observer).
 * Escucha eventos de dominio (pedidos creados/pagados, stock bajo, comprobantes emitidos)
 * y genera notificaciones internas / correos electrónicos sin acoplar módulos.
 */
@Injectable()
export class DomainNotificationListener implements OnModuleInit {
  private readonly logger = new Logger(DomainNotificationListener.name);

  constructor(
    private readonly eventBus: DomainEventBus,
    private readonly notificationsService: NotificationsService,
    private readonly emailService: EmailService,
    private readonly prisma: PrismaService,
  ) {}

  onModuleInit(): void {
    this.eventBus.subscribe('order.created', async (ev) => {
      if (!ev.customerId) return;
      await this.safeNotify(
        'INTERNA',
        `Pedido ${ev.orderNumber} registrado`,
        `Tu pedido ${ev.orderNumber} por S/ ${ev.total} (${ev.deliveryMethod}) fue registrado y espera confirmación de pago.`,
        BigInt(ev.customerId),
      );
    });

    this.eventBus.subscribe('order.paid', async (ev) => {
      if (!ev.customerId) return;
      const amount = (ev.amountCents / 100).toFixed(2);
      await this.safeNotify(
        'INTERNA',
        `Pago confirmado — Pedido ${ev.orderNumber}`,
        `Recibimos tu pago de S/ ${amount} para el pedido ${ev.orderNumber}. Ya estamos preparando tu orden.`,
        BigInt(ev.customerId),
      );
    });

    this.eventBus.subscribe('stock.low', async (ev) => {
      await this.safeNotify(
        'INTERNA',
        `Alerta de stock bajo: ${ev.sku}`,
        `El producto "${ev.productName}" (SKU: ${ev.sku}) tiene ${ev.stock} unidades disponibles (mínimo configurado: ${ev.minimumStock}).`,
      );
    });

    this.eventBus.subscribe('receipt.issued', async (ev) => {
      if (!this.emailService.isConfigured()) return;
      try {
        const order = await this.prisma.order.findUnique({
          where: { id: BigInt(ev.orderId) },
          include: { billing: true, customer: true },
        });
        const recipient = order?.billing?.email || order?.customer?.email;
        if (!recipient) return;

        await this.emailService.sendReceiptEmail({
          to: recipient,
          customerName: order.billing?.legalName || order.customer?.name || 'Cliente',
          orderNumber: order.number,
          receiptType: ev.receiptType,
          fullNumber: ev.fullNumber,
          total: ev.total,
          currency: order.currency,
        });
      } catch (err: any) {
        this.logger.warn(
          `No se pudo enviar correo de comprobante ${ev.fullNumber}: ${err?.message || err}`,
        );
      }
    });
  }

  private async safeNotify(
    channel: 'INTERNA' | 'EMAIL',
    title: string,
    message: string,
    customerId?: bigint,
    userId?: bigint,
  ): Promise<void> {
    try {
      await this.notificationsService.sendNotification(channel, title, message, customerId, userId);
    } catch (err) {
      this.logger.warn(
        `No se pudo crear notificación automática ("${title}"): ${(err as Error)?.message}`,
      );
    }
  }
}
