import { Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
  ValidationException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { BillingDocumentType, DeliveryMethod, ReceiptType } from '../enums/order-status.enum';
import { CreateCheckoutRequestDto } from '../../presentation/dto/checkout.dto';

export interface CheckoutValidationContext {
  dto: CreateCheckoutRequestDto;
  cart: any;
}

/**
 * Patrón GoF: Chain of Responsibility.
 * Encadena validadores independientes del proceso de checkout antes de abrir la transacción.
 */
export abstract class CheckoutValidationHandler {
  private nextHandler: CheckoutValidationHandler | null = null;

  setNext(handler: CheckoutValidationHandler): CheckoutValidationHandler {
    this.nextHandler = handler;
    return handler;
  }

  async handle(context: CheckoutValidationContext): Promise<void> {
    await this.validate(context);
    if (this.nextHandler) {
      await this.nextHandler.handle(context);
    }
  }

  protected abstract validate(context: CheckoutValidationContext): Promise<void> | void;
}

export class CartActiveValidationHandler extends CheckoutValidationHandler {
  protected validate(context: CheckoutValidationContext): void {
    const { cart, dto } = context;
    if (!cart) {
      throw new EntityNotFoundException('Cart', dto.cartId);
    }
    if (cart.status !== 'ACTIVO') {
      throw new BusinessRuleViolationException(`Cart ${dto.cartId} is not ACTIVO`);
    }
    if (!Array.isArray(cart.items) || cart.items.length === 0) {
      throw new BusinessRuleViolationException('Cannot checkout an empty cart');
    }
  }
}

export class DeliveryParamsValidationHandler extends CheckoutValidationHandler {
  protected validate(context: CheckoutValidationContext): void {
    const { dto } = context;
    if (dto.deliveryMethod === DeliveryMethod.RETIRO) {
      if (!dto.pickupLocationId) {
        throw new ValidationException('pickupLocationId is required for RETIRO');
      }
      if (dto.shalomAgencyId) {
        throw new ValidationException('shalomAgencyId must not be sent for RETIRO');
      }
    } else if (dto.deliveryMethod === DeliveryMethod.ENVIO) {
      if (!dto.shalomAgencyId) {
        throw new ValidationException('shalomAgencyId is required for ENVIO');
      }
      if (dto.pickupLocationId) {
        throw new ValidationException('pickupLocationId must not be sent for ENVIO');
      }
    }
  }
}

export class BillingRulesValidationHandler extends CheckoutValidationHandler {
  protected validate(context: CheckoutValidationContext): void {
    const { billing } = context.dto;
    if (billing.receiptType === ReceiptType.FACTURA) {
      if (billing.documentType !== BillingDocumentType.RUC || billing.documentNumber.length !== 11) {
        throw new ValidationException('FACTURA requires a valid 11-digit RUC');
      }
      if (!billing.taxAddress) {
        throw new ValidationException('FACTURA requires taxAddress (dirección fiscal)');
      }
    } else if (
      billing.documentType === BillingDocumentType.DNI &&
      billing.documentNumber.length !== 8
    ) {
      throw new ValidationException('BOLETA with DNI requires an 8-digit number');
    }
  }
}

export class StockAvailabilityValidationHandler extends CheckoutValidationHandler {
  protected validate(context: CheckoutValidationContext): void {
    for (const item of context.cart.items) {
      const available = item.product.inventory
        ? item.product.inventory.stock - item.product.inventory.reservedStock
        : 0;
      if (available < item.quantity) {
        throw new BusinessRuleViolationException(
          `Insufficient stock for ${item.product.name}. Available: ${available}, required: ${item.quantity}`,
        );
      }
    }
  }
}

@Injectable()
export class CheckoutValidationChain {
  private readonly head: CheckoutValidationHandler;

  constructor() {
    const cartHandler = new CartActiveValidationHandler();
    const deliveryHandler = new DeliveryParamsValidationHandler();
    const billingHandler = new BillingRulesValidationHandler();
    const stockHandler = new StockAvailabilityValidationHandler();

    cartHandler.setNext(deliveryHandler).setNext(billingHandler).setNext(stockHandler);
    this.head = cartHandler;
  }

  async validate(context: CheckoutValidationContext): Promise<void> {
    await this.head.handle(context);
  }
}
