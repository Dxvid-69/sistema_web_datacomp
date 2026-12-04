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
var CheckoutService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckoutService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const pricing_service_1 = require("../../../carts/domain/services/pricing.service");
const stock_reservation_port_1 = require("../../../inventory/application/ports/outbound/stock-reservation.port");
const payment_gateway_port_1 = require("../../../payments/application/ports/payment-gateway.port");
const order_status_enum_1 = require("../../domain/enums/order-status.enum");
let CheckoutService = CheckoutService_1 = class CheckoutService {
    prisma;
    stockReservationPort;
    paymentGateway;
    logger = new common_1.Logger(CheckoutService_1.name);
    constructor(prisma, stockReservationPort, paymentGateway) {
        this.prisma = prisma;
        this.stockReservationPort = stockReservationPort;
        this.paymentGateway = paymentGateway;
    }
    async createCheckout(dto, authenticatedCustomerId) {
        let cartId;
        try {
            cartId = BigInt(dto.cartId);
        }
        catch {
            throw new domain_exception_1.ValidationException('cartId debe ser un identificador numérico válido.');
        }
        const cart = await this.prisma.cart.findUnique({
            where: { id: cartId },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                inventory: true,
                                promotions: {
                                    where: {
                                        active: true,
                                        startsAt: { lte: new Date() },
                                        endsAt: { gt: new Date() },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        if (!cart) {
            throw new domain_exception_1.EntityNotFoundException('Cart', dto.cartId);
        }
        if (cart.status !== 'ACTIVO') {
            throw new domain_exception_1.BusinessRuleViolationException(`Cart ${dto.cartId} is not ACTIVO`);
        }
        if (cart.items.length === 0) {
            throw new domain_exception_1.BusinessRuleViolationException('Cannot checkout an empty cart');
        }
        const customerId = authenticatedCustomerId || cart.customerId || null;
        let destinationName = '';
        let destinationDepartment = '';
        let destinationProvince = null;
        let destinationDistrict = null;
        let destinationAddress = '';
        let destinationPhone = null;
        let destinationSchedule = null;
        let pickupLocationId = null;
        let shalomAgencyId = null;
        if (dto.deliveryMethod === order_status_enum_1.DeliveryMethod.RETIRO) {
            if (!dto.pickupLocationId) {
                throw new domain_exception_1.ValidationException('pickupLocationId is required when deliveryMethod is RETIRO');
            }
            if (dto.shalomAgencyId) {
                throw new domain_exception_1.ValidationException('shalomAgencyId cannot be provided when deliveryMethod is RETIRO');
            }
            pickupLocationId = BigInt(dto.pickupLocationId);
            const location = await this.prisma.pickupLocation.findUnique({
                where: { id: pickupLocationId },
            });
            if (!location || !location.active) {
                throw new domain_exception_1.BusinessRuleViolationException('Pickup location is inactive or invalid');
            }
            destinationName = location.name;
            destinationDepartment = location.department;
            destinationProvince = location.province;
            destinationDistrict = location.district;
            destinationAddress = location.address;
            destinationPhone = location.phone;
            destinationSchedule = location.schedule;
        }
        else if (dto.deliveryMethod === order_status_enum_1.DeliveryMethod.ENVIO) {
            if (!dto.shalomAgencyId) {
                throw new domain_exception_1.ValidationException('shalomAgencyId is required when deliveryMethod is ENVIO');
            }
            if (dto.pickupLocationId) {
                throw new domain_exception_1.ValidationException('pickupLocationId cannot be provided when deliveryMethod is ENVIO');
            }
            shalomAgencyId = BigInt(dto.shalomAgencyId);
            const agency = await this.prisma.shalomAgency.findUnique({
                where: { id: shalomAgencyId },
            });
            if (!agency || !agency.active) {
                throw new domain_exception_1.BusinessRuleViolationException('Shalom agency is inactive or invalid');
            }
            destinationName = agency.name;
            destinationDepartment = agency.department;
            destinationProvince = agency.province;
            destinationDistrict = agency.district;
            destinationAddress = agency.address;
            destinationPhone = agency.phone;
            destinationSchedule = agency.schedule;
        }
        if (dto.billing.receiptType === order_status_enum_1.ReceiptType.FACTURA) {
            if (dto.billing.documentType !== order_status_enum_1.BillingDocumentType.RUC || dto.billing.documentNumber.length !== 11) {
                throw new domain_exception_1.ValidationException('FACTURA requires a valid 11-digit RUC');
            }
            if (!dto.billing.taxAddress) {
                throw new domain_exception_1.ValidationException('FACTURA requires taxAddress (dirección fiscal)');
            }
        }
        else {
            if (dto.billing.documentType === order_status_enum_1.BillingDocumentType.DNI &&
                dto.billing.documentNumber.length !== 8) {
                throw new domain_exception_1.ValidationException('BOLETA with DNI requires an 8-digit number');
            }
        }
        let couponInput;
        let couponId = null;
        if (dto.couponCode) {
            const now = new Date();
            const coupon = await this.prisma.coupon.findUnique({
                where: { code: dto.couponCode.trim().toUpperCase() },
                include: {
                    _count: {
                        select: { orders: { where: { status: { not: 'CANCELADO' } } } },
                    },
                },
            });
            if (coupon &&
                coupon.active &&
                (!coupon.startDate || coupon.startDate <= now) &&
                (!coupon.endDate || coupon.endDate > now) &&
                (coupon.maxUses === null || coupon._count.orders < coupon.maxUses)) {
                couponInput = {
                    id: coupon.id,
                    code: coupon.code,
                    discountPercentage: Number(coupon.discountPercentage),
                    minimumPurchase: Number(coupon.minimumPurchase),
                };
                couponId = coupon.id;
            }
            else {
                throw new domain_exception_1.BusinessRuleViolationException('Provided coupon is expired, inactive or invalid');
            }
        }
        const pricingItems = cart.items.map((item) => {
            const activePromo = item.product.promotions[0];
            return {
                productId: item.productId,
                productName: item.product.name,
                sku: item.product.sku,
                quantity: item.quantity,
                salePrice: Number(item.product.salePrice),
                directDiscountPercentage: Number(item.product.discount),
                promotionalDiscountPercentage: activePromo ? Number(activePromo.discountPercentage) : undefined,
                promotionalId: activePromo ? activePromo.id : undefined,
            };
        });
        const pricingResult = pricing_service_1.OrderPricingService.calculate(pricingItems, couponInput);
        for (const item of cart.items) {
            const available = item.product.inventory
                ? item.product.inventory.stock - item.product.inventory.reservedStock
                : 0;
            if (available < item.quantity) {
                throw new domain_exception_1.BusinessRuleViolationException(`Insufficient stock for ${item.product.name}. Available: ${available}, required: ${item.quantity}`);
            }
        }
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
        const createdOrder = await this.prisma.$transaction(async (tx) => {
            const seqResult = await tx.$queryRaw `
          SELECT nextval('pedido_numero_seq') as nextval
        `;
            const seqNum = seqResult[0].nextval;
            const orderNumber = `PED-${seqNum.toString().padStart(6, '0')}`;
            const order = await tx.order.create({
                data: {
                    number: orderNumber,
                    customerId,
                    couponId,
                    originCartId: cart.id,
                    currency: 'PEN',
                    subtotal: pricingResult.subtotal.amount,
                    discount: pricingResult.totalDiscount.amount,
                    shippingCost: pricingResult.shippingCost.amount,
                    tax: pricingResult.includedTax.amount,
                    total: pricingResult.total.amount,
                    status: 'PENDIENTE',
                    reservationExpiresAt: expiresAt,
                    customerNotes: dto.customerNotes,
                },
            });
            for (const item of cart.items) {
                const calculated = pricingResult.items.find((ci) => ci.productId === item.productId);
                await tx.orderDetail.create({
                    data: {
                        orderId: order.id,
                        productId: item.productId,
                        promotionId: calculated.promotionId,
                        productSku: item.product.sku,
                        productName: item.product.name,
                        quantity: item.quantity,
                        unitPrice: calculated.unitPrice.amount,
                        discountPercentage: calculated.appliedDiscountPercentage,
                        discount: calculated.itemDiscount.amount,
                        tax: calculated.includedTax.amount,
                        total: calculated.itemTotal.amount,
                    },
                });
            }
            await tx.orderBilling.create({
                data: {
                    orderId: order.id,
                    receiptType: dto.billing.receiptType,
                    documentType: dto.billing.documentType,
                    documentNumber: dto.billing.documentNumber,
                    legalName: dto.billing.legalName,
                    phone: dto.billing.phone,
                    email: dto.billing.email,
                    taxAddress: dto.billing.taxAddress,
                },
            });
            if (dto.consignee) {
                await tx.orderConsignee.create({
                    data: {
                        orderId: order.id,
                        fullName: dto.consignee.fullName,
                        documentType: dto.consignee.documentType,
                        documentNumber: dto.consignee.documentNumber,
                        phone: dto.consignee.phone,
                    },
                });
            }
            await tx.shipping.create({
                data: {
                    orderId: order.id,
                    deliveryMethod: dto.deliveryMethod,
                    pickupLocationId,
                    shalomAgencyId,
                    destinationName,
                    destinationDepartment,
                    destinationProvince,
                    destinationDistrict,
                    destinationAddress,
                    destinationPhone,
                    destinationSchedule,
                    status: 'PENDIENTE',
                },
            });
            for (const item of cart.items) {
                await this.stockReservationPort.reserve({
                    orderId: order.id,
                    productId: item.productId,
                    quantity: item.quantity,
                    expiresAt,
                }, tx);
            }
            await tx.orderEvent.create({
                data: {
                    orderId: order.id,
                    origin: 'CLIENTE',
                    eventType: 'PEDIDO',
                    stateNew: 'PENDIENTE',
                    description: `Pedido ${orderNumber} creado en checkout`,
                },
            });
            await tx.cart.update({
                where: { id: cart.id },
                data: { status: 'CONVERTIDO' },
            });
            return order;
        }, {
            timeout: 15000,
        });
        const stripeStatus = await this.paymentGateway.checkConnectivity();
        if (!stripeStatus.connected) {
            throw new domain_exception_1.BusinessRuleViolationException('No es posible procesar el pago en este momento. Intenta nuevamente en unos minutos.');
        }
        const amountInMinorUnits = Math.round(pricingResult.total.amount * 100);
        const idempotencyKey = (0, crypto_1.randomUUID)();
        let clientSecret;
        let checkoutUrl;
        let stripeSessionId;
        try {
            const intentResult = await this.paymentGateway.createIntent({
                orderId: createdOrder.id.toString(),
                orderNumber: createdOrder.number,
                amountInMinorUnits,
                currency: 'PEN',
                idempotencyKey,
            });
            clientSecret = intentResult.clientSecret;
            const defaultOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
            const baseSuccess = dto.successUrl || `${defaultOrigin}/?view=order-confirmation&payment_status=success`;
            const successSep = baseSuccess.includes('?') ? '&' : '?';
            const successUrl = baseSuccess.includes('session_id=')
                ? baseSuccess
                : `${baseSuccess}${successSep}order_id=${createdOrder.id.toString()}&session_id={CHECKOUT_SESSION_ID}`;
            const cancelUrl = dto.cancelUrl || `${defaultOrigin}/?view=checkout&canceled=true`;
            const hasDiscount = pricingResult.totalDiscount.amount > 0;
            const lineItems = hasDiscount
                ? [
                    {
                        name: `Pedido ${createdOrder.number} (${cart.items.length} producto${cart.items.length === 1 ? '' : 's'})`,
                        quantity: 1,
                        unitAmountInMinorUnits: amountInMinorUnits,
                    },
                ]
                : cart.items.map((it) => ({
                    name: it.product.name,
                    quantity: it.quantity,
                    unitAmountInMinorUnits: Math.round(Number(it.product.salePrice) * 100),
                }));
            const sessionResult = await this.paymentGateway.createCheckoutSession({
                orderId: createdOrder.id.toString(),
                orderNumber: createdOrder.number,
                amountInMinorUnits,
                currency: 'PEN',
                customerEmail: dto.billing.email,
                successUrl,
                cancelUrl,
                items: lineItems,
            });
            checkoutUrl = sessionResult.checkoutUrl;
            stripeSessionId = sessionResult.sessionId;
            await this.prisma.payment.create({
                data: {
                    orderId: createdOrder.id,
                    amount: pricingResult.total.amount,
                    currency: 'PEN',
                    status: 'PENDIENTE',
                    idempotencyKey,
                    stripePaymentIntentId: intentResult.paymentIntentId,
                    stripeStatus: intentResult.status,
                    stripeLivemode: intentResult.livemode,
                },
            });
        }
        catch (err) {
            this.logger.error(`Failed to initialize payment session for order ${createdOrder.number}: ${err.message}`);
            throw new domain_exception_1.BusinessRuleViolationException('No se pudo iniciar la sesión de pago. Por favor intenta nuevamente.');
        }
        return {
            orderId: createdOrder.id.toString(),
            orderNumber: createdOrder.number,
            status: createdOrder.status,
            currency: createdOrder.currency,
            subtotal: pricingResult.subtotal.toString(),
            discount: pricingResult.totalDiscount.toString(),
            shippingCost: pricingResult.shippingCost.toString(),
            tax: pricingResult.includedTax.toString(),
            total: pricingResult.total.toString(),
            reservationExpiresAt: expiresAt.toISOString(),
            clientSecret,
            checkoutUrl,
            stripeSessionId,
        };
    }
};
exports.CheckoutService = CheckoutService;
exports.CheckoutService = CheckoutService = CheckoutService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(stock_reservation_port_1.STOCK_RESERVATION_PORT)),
    __param(2, (0, common_1.Inject)(payment_gateway_port_1.PAYMENT_GATEWAY_PORT)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object, Object])
], CheckoutService);
//# sourceMappingURL=checkout.service.js.map