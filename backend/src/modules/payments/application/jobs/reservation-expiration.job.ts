import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import {
  STOCK_RESERVATION_PORT,
  StockReservationPort,
} from '../../../inventory/application/ports/outbound/stock-reservation.port';

@Injectable()
export class ReservationExpirationJob {
  private readonly logger = new Logger(ReservationExpirationJob.name);
  private isRunning = false;

  constructor(
    private readonly prisma: PrismaService,
    @Inject(STOCK_RESERVATION_PORT)
    private readonly stockReservationPort: StockReservationPort,
  ) {}

  @Cron('*/30 * * * * *')
  async handleExpiredReservations(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;

    try {
      const now = new Date();
      // Find active reservations that have expired
      const expiredReservations = await this.prisma.stockReservation.findMany({
        where: {
          status: 'ACTIVA',
          expiresAt: { lte: now },
        },
        take: 50,
      });

      if (expiredReservations.length === 0) return;

      this.logger.log(`Found ${expiredReservations.length} expired reservations to release.`);

      for (const res of expiredReservations) {
        try {
          await this.stockReservationPort.expire(res.orderId, res.productId);

          // Check if order still has pending reservations
          const activeLeft = await this.prisma.stockReservation.count({
            where: {
              orderId: res.orderId,
              status: 'ACTIVA',
            },
          });

          if (activeLeft === 0) {
            const order = await this.prisma.order.findUnique({
              where: { id: res.orderId },
            });

            if (order && order.status === 'PENDIENTE') {
              await this.prisma.order.update({
                where: { id: order.id },
                data: { status: 'CANCELADO' },
              });

              await this.prisma.orderEvent.create({
                data: {
                  orderId: order.id,
                  origin: 'SISTEMA',
                  eventType: 'PEDIDO',
                  stateBefore: 'PENDIENTE',
                  stateNew: 'CANCELADO',
                  description: 'Pedido cancelado automáticamente por vencimiento de reserva de stock',
                },
              });

              this.logger.log(`Order ${order.number} canceled due to reservation expiration.`);
            }
          }
        } catch (err: any) {
          this.logger.error(
            `Error expiring reservation for Order ${res.orderId}, Product ${res.productId}: ${err.message}`,
          );
        }
      }
    } finally {
      this.isRunning = false;
    }
  }
}
