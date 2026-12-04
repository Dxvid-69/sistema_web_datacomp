import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { StockReservationPort } from '../../../inventory/application/ports/outbound/stock-reservation.port';
export declare class ReservationExpirationJob {
    private readonly prisma;
    private readonly stockReservationPort;
    private readonly logger;
    private isRunning;
    constructor(prisma: PrismaService, stockReservationPort: StockReservationPort);
    handleExpiredReservations(): Promise<void>;
}
