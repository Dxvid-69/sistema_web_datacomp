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
        const [order, storeSetting] = await Promise.all([
          this.prisma.order.findUnique({
            where: { id: BigInt(ev.orderId) },
            include: {
              billing: true,
              customer: true,
              shipping: true,
              details: { orderBy: { id: 'asc' } },
              payments: { orderBy: { createdAt: 'desc' }, take: 1 },
              receipts: { where: { id: BigInt(ev.receiptId) }, include: { series: true } },
            },
          }),
          this.prisma.storeSetting.findUnique({ where: { id: 1 } }),
        ]);

        const recipient = order?.billing?.email || order?.customer?.email;
        if (!recipient || !order) return;

        const receipt = order.receipts[0];
        const payment = order.payments[0];
        const paymentMethod = payment?.cardBrand
          ? `Tarjeta ${payment.cardBrand.toUpperCase()}`
          : 'Pago en Línea';
        const shippingAddress = order.shipping
          ? [
              order.shipping.destinationAddress,
              order.shipping.destinationDistrict,
              order.shipping.destinationProvince,
              order.shipping.destinationDepartment,
            ]
              .filter(Boolean)
              .join(', ')
          : undefined;

        await this.emailService.sendReceiptEmail({
          to: recipient,
          receipt: {
            fullNumber: ev.fullNumber,
            seriesCode: receipt?.series?.series || (ev.receiptType === 'FACTURA' ? 'F001' : 'B001'),
            number: Number(receipt?.number || 1),
            receiptType: ev.receiptType,
            orderNumber: order.number,
            issuerName: storeSetting?.businessName || storeSetting?.name || 'DATACOMP PERU S.A.C.',
            issuerRuc: storeSetting?.ruc || '20601248911',
            issuerAddress: storeSetting?.address || undefined,
            issuerPhone: storeSetting?.phone || undefined,
            issuerEmail: storeSetting?.contactEmail || undefined,
            customerName: order.billing?.legalName || order.customer?.name || 'Cliente',
            customerDocumentType: order.billing?.documentType,
            customerDocument: order.billing?.documentNumber,
            customerAddress: order.billing?.taxAddress || shippingAddress,
            paymentMethod,
            issuedAt: receipt?.issuedAt || order.createdAt,
            currency: order.currency,
            subtotal: Number(order.subtotal),
            discount: Number(order.discount),
            tax: Number(order.tax),
            total: Number(ev.total),
            status: receipt?.status || 'EMITIDO',
            items: order.details.map((d) => {
              const itemTotal = Number(d.total);
              return {
                description: d.productName,
                unitMeasure: 'UND',
                quantity: d.quantity,
                unitPrice: Number(d.unitPrice),
                subtotal: Number((itemTotal / 1.18).toFixed(2)),
                total: itemTotal,
              };
            }),
          },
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
