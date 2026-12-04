import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/database/prisma.service';
import { ReserveStockCommand, StockReservationPort } from '../application/ports/outbound/stock-reservation.port';

@Injectable()
export class PrismaStockReservationAdapter implements StockReservationPort {
  constructor(private readonly prisma: PrismaService) {}

  async reserve(c: ReserveStockCommand, client?: any): Promise<void> {
    const db = client || this.prisma;
    await db.$executeRaw`
      SELECT reservar_stock(
        ${c.orderId}::bigint,
        ${c.productId}::bigint,
        ${c.quantity}::integer,
        ${c.expiresAt}::timestamptz
      )
    `;
  }

  async consume(orderId: bigint, productId: bigint, client?: any): Promise<void> {
    await this.close(orderId, productId, 'CONSUMIDA', client);
  }

  async release(orderId: bigint, productId: bigint, client?: any): Promise<void> {
    await this.close(orderId, productId, 'LIBERADA', client);
  }

  async expire(orderId: bigint, productId: bigint, client?: any): Promise<void> {
    await this.close(orderId, productId, 'EXPIRADA', client);
  }

  private async close(orderId: bigint, productId: bigint, state: string, client?: any): Promise<void> {
    const db = client || this.prisma;
    await db.$executeRaw`
      SELECT cerrar_reserva(
        ${orderId}::bigint,
        ${productId}::bigint,
        ${state}::text
      )
    `;
  }
}
