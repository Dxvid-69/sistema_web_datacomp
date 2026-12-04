"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ReservationExpirationJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReservationExpirationJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const stock_reservation_port_1 = require("../../../inventory/application/ports/outbound/stock-reservation.port");
let ReservationExpirationJob = ReservationExpirationJob_1 = class ReservationExpirationJob {
    prisma;
    stockReservationPort;
    logger = new common_1.Logger(ReservationExpirationJob_1.name);
    isRunning = false;
    constructor(prisma, stockReservationPort) {
        this.prisma = prisma;
        this.stockReservationPort = stockReservationPort;
    }
    async handleExpiredReservations() {
        if (this.isRunning)
            return;
        this.isRunning = true;
        try {
            const now = new Date();
            const expiredReservations = await this.prisma.stockReservation.findMany({
                where: {
                    status: 'ACTIVA',
                    expiresAt: { lte: now },
                },
                take: 50,
            });
            if (expiredReservations.length === 0)
                return;
            this.logger.log(`Found ${expiredReservations.length} expired reservations to release.`);
            for (const res of expiredReservations) {
                try {
                    await this.stockReservationPort.expire(res.orderId, res.productId);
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
                }
                catch (err) {
                    this.logger.error(`Error expiring reservation for Order ${res.orderId}, Product ${res.productId}: ${err.message}`);
                }
            }
        }
        finally {
            this.isRunning = false;
        }
    }
};
exports.ReservationExpirationJob = ReservationExpirationJob;
__decorate([
    (0, schedule_1.Cron)('*/30 * * * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReservationExpirationJob.prototype, "handleExpiredReservations", null);
exports.ReservationExpirationJob = ReservationExpirationJob = ReservationExpirationJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(stock_reservation_port_1.STOCK_RESERVATION_PORT)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object])
], ReservationExpirationJob);
//# sourceMappingURL=reservation-expiration.job.js.map