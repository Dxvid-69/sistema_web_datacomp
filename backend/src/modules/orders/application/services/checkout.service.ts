import { Inject, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
  ValidationException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  OrderPricingService,
  PricingCouponInput,
  PricingItemInput,
} from '../../../carts/domain/services/pricing.service';
import {
  STOCK_RESERVATION_PORT,
  StockReservationPort,
} from '../../../inventory/application/ports/outbound/stock-reservation.port';
import {
  PAYMENT_GATEWAY_PORT,
  PaymentGatewayPort,
} from '../../../payments/application/ports/payment-gateway.port';
import {
  BillingDocumentType,
  DeliveryMethod,
  ReceiptType,
} from '../../domain/enums/order-status.enum';
import {
  CheckoutResponseDto,
  CreateCheckoutRequestDto,
} from '../../presentation/dto/checkout.dto';

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(STOCK_RESERVATION_PORT)
    private readonly stockReservationPort: StockReservationPort,
    @Inject(PAYMENT_GATEWAY_PORT)
    private readonly paymentGateway: PaymentGatewayPort,
  ) {}

  async createCheckout(
    dto: CreateCheckoutRequestDto,
    authenticatedCustomerId?: bigint,
  ): Promise<CheckoutResponseDto> {
    let cartId: bigint;
    try {
      cartId = BigInt(dto.cartId);
    } catch {
      throw new ValidationException('cartId debe ser un identificador numérico válido.');
    }

    // 1. Fetch active cart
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
      throw new EntityNotFoundException('Cart', dto.cartId);
    }
    if (cart.status !== 'ACTIVO') {
      throw new BusinessRuleViolationException(`Cart ${dto.cartId} is not ACTIVO`);
    }
    if (cart.items.length === 0) {
      throw new BusinessRuleViolationException('Cannot checkout an empty cart');
    }

    const customerId = authenticatedCustomerId || cart.customerId || null;

    // 2. Validate Delivery Method and Destination
    let destinationName = '';
    let destinationDepartment = '';
    let destinationProvince: string | null = null;
    let destinationDistrict: string | null = null;
    let destinationAddress = '';
    let destinationPhone: string | null = null;
    let destinationSchedule: string | null = null;
    let pickupLocationId: bigint | null = null;
    let shalomAgencyId: bigint | null = null;

    if (dto.deliveryMethod === DeliveryMethod.RETIRO) {
      if (!dto.pickupLocationId) {
        throw new ValidationException('pickupLocationId is required when deliveryMethod is RETIRO');
      }
      if (dto.shalomAgencyId) {
        throw new ValidationException('shalomAgencyId cannot be provided when deliveryMethod is RETIRO');
      }
      pickupLocationId = BigInt(dto.pickupLocationId);
      const location = await this.prisma.pickupLocation.findUnique({
        where: { id: pickupLocationId },
      });
      if (!location || !location.active) {
        throw new BusinessRuleViolationException('Pickup location is inactive or invalid');
      }
      destinationName = location.name;
      destinationDepartment = location.department;
      destinationProvince = location.province;
      destinationDistrict = location.district;
      destinationAddress = location.address;
      destinationPhone = location.phone;
      destinationSchedule = location.schedule;
    } else if (dto.deliveryMethod === DeliveryMethod.ENVIO) {
      if (!dto.shalomAgencyId) {
        throw new ValidationException('shalomAgencyId is required when deliveryMethod is ENVIO');
      }
      if (dto.pickupLocationId) {
        throw new ValidationException('pickupLocationId cannot be provided when deliveryMethod is ENVIO');
      }
      shalomAgencyId = BigInt(dto.shalomAgencyId);
      const agency = await this.prisma.shalomAgency.findUnique({
        where: { id: shalomAgencyId },
      });
      if (!agency || !agency.active) {
        throw new BusinessRuleViolationException('Shalom agency is inactive or invalid');
      }
      destinationName = agency.name;
      destinationDepartment = agency.department;
      destinationProvince = agency.province;
      destinationDistrict = agency.district;
      destinationAddress = agency.address;
      destinationPhone = agency.phone;
      destinationSchedule = agency.schedule;
    }

    // 3. Validate Billing Rules (SUNAT Boleta/Factura consistency)
    if (dto.billing.receiptType === ReceiptType.FACTURA) {
      if (dto.billing.documentType !== BillingDocumentType.RUC || dto.billing.documentNumber.length !== 11) {
        throw new ValidationException('FACTURA requires a valid 11-digit RUC');
      }
      if (!dto.billing.taxAddress) {
        throw new ValidationException('FACTURA requires taxAddress (dirección fiscal)');
      }
    } else {
      if (
        dto.billing.documentType === BillingDocumentType.DNI &&
        dto.billing.documentNumber.length !== 8
      ) {
        throw new ValidationException('BOLETA with DNI requires an 8-digit number');
      }
    }

    // 4. Validate Coupon if provided
    let couponInput: PricingCouponInput | undefined;
    let couponId: bigint | null = null;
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

      if (
        coupon &&
        coupon.active &&
        (!coupon.startDate || coupon.startDate <= now) &&
        (!coupon.endDate || coupon.endDate > now) &&
        (coupon.maxUses === null || coupon._count.orders < coupon.maxUses)
      ) {
        couponInput = {
          id: coupon.id,
          code: coupon.code,
          discountPercentage: Number(coupon.discountPercentage),
          minimumPurchase: Number(coupon.minimumPurchase),
        };
        couponId = coupon.id;
      } else {
        throw new BusinessRuleViolationException('Provided coupon is expired, inactive or invalid');
      }
    }

    // 5. Recalculate Prices using OrderPricingService
    const pricingItems: PricingItemInput[] = cart.items.map((item) => {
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

    const pricingResult = OrderPricingService.calculate(pricingItems, couponInput);

    // 6. Verify Stock for every item
    for (const item of cart.items) {
      const available = item.product.inventory
        ? item.product.inventory.stock - item.product.inventory.reservedStock
        : 0;
      if (available < item.quantity) {
        throw new BusinessRuleViolationException(
          `Insufficient stock for ${item.product.name}. Available: ${available}, required: ${item.quantity}`,
        );
      }
    }

    // 7. Calculate Reservation TTL (15 minutes)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // 8. Transactional Order Creation
    const createdOrder = await this.prisma.$transaction(
      async (tx) => {
        // Generate atomic order number
        const seqResult = await tx.$queryRaw<{ nextval: bigint }[]>`
          SELECT nextval('pedido_numero_seq') as nextval
        `;
        const seqNum = seqResult[0].nextval;
        const orderNumber = `PED-${seqNum.toString().padStart(6, '0')}`;

        // Create Order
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

        // Create OrderDetails
        for (const item of cart.items) {
          const calculated = pricingResult.items.find((ci) => ci.productId === item.productId)!;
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

        // Create OrderBilling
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

        // Create OrderConsignee if provided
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

        // Create Shipping record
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

        // Call native stock reservation function for each product
        for (const item of cart.items) {
          await this.stockReservationPort.reserve(
            {
              orderId: order.id,
              productId: item.productId,
              quantity: item.quantity,
              expiresAt,
            },
            tx,
          );
        }

        // Record Order Event
        await tx.orderEvent.create({
          data: {
            orderId: order.id,
            origin: 'CLIENTE',
            eventType: 'PEDIDO',
            stateNew: 'PENDIENTE',
            description: `Pedido ${orderNumber} creado en checkout`,
          },
        });

        // Convert cart
        await tx.cart.update({
          where: { id: cart.id },
          data: { status: 'CONVERTIDO' },
        });

        return order;
      },
      {
        timeout: 15000,
      },
    );

    // 9. Verify Payment Gateway Connectivity & Create PaymentIntent + Checkout Session
    const stripeStatus = await this.paymentGateway.checkConnectivity();
    if (!stripeStatus.connected) {
      throw new BusinessRuleViolationException(
        'No es posible procesar el pago en este momento. Intenta nuevamente en unos minutos.',
      );
    }

    const amountInMinorUnits = Math.round(pricingResult.total.amount * 100);
    const idempotencyKey = randomUUID();

    let clientSecret: string | undefined;
    let checkoutUrl: string | undefined;
    let stripeSessionId: string | undefined;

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
      const baseSuccess =
        dto.successUrl || `${defaultOrigin}/?view=order-confirmation&payment_status=success`;
      const successSep = baseSuccess.includes('?') ? '&' : '?';
      const successUrl = baseSuccess.includes('session_id=')
        ? baseSuccess
        : `${baseSuccess}${successSep}order_id=${createdOrder.id.toString()}&session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = dto.cancelUrl || `${defaultOrigin}/?view=checkout&canceled=true`;

      // Si hay cupón o descuento global, enviar el monto total final exacto calculado para que coincida con el pedido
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

      // Save initial payment record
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
    } catch (err: any) {
      this.logger.error(
        `Failed to initialize payment session for order ${createdOrder.number}: ${err.message}`,
      );
      throw new BusinessRuleViolationException(
        'No se pudo iniciar la sesión de pago. Por favor intenta nuevamente.',
      );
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
}
