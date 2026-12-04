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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckoutValidationChain = exports.StockAvailabilityValidationHandler = exports.BillingRulesValidationHandler = exports.DeliveryParamsValidationHandler = exports.CartActiveValidationHandler = exports.CheckoutValidationHandler = void 0;
const common_1 = require("@nestjs/common");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const order_status_enum_1 = require("../enums/order-status.enum");
class CheckoutValidationHandler {
    nextHandler = null;
    setNext(handler) {
        this.nextHandler = handler;
        return handler;
    }
    async handle(context) {
        await this.validate(context);
        if (this.nextHandler) {
            await this.nextHandler.handle(context);
        }
    }
}
exports.CheckoutValidationHandler = CheckoutValidationHandler;
class CartActiveValidationHandler extends CheckoutValidationHandler {
    validate(context) {
        const { cart, dto } = context;
        if (!cart) {
            throw new domain_exception_1.EntityNotFoundException('Cart', dto.cartId);
        }
        if (cart.status !== 'ACTIVO') {
            throw new domain_exception_1.BusinessRuleViolationException(`Cart ${dto.cartId} is not ACTIVO`);
        }
        if (!Array.isArray(cart.items) || cart.items.length === 0) {
            throw new domain_exception_1.BusinessRuleViolationException('Cannot checkout an empty cart');
        }
    }
}
exports.CartActiveValidationHandler = CartActiveValidationHandler;
class DeliveryParamsValidationHandler extends CheckoutValidationHandler {
    validate(context) {
        const { dto } = context;
        if (dto.deliveryMethod === order_status_enum_1.DeliveryMethod.RETIRO) {
            if (!dto.pickupLocationId) {
                throw new domain_exception_1.ValidationException('pickupLocationId is required for RETIRO');
            }
            if (dto.shalomAgencyId) {
                throw new domain_exception_1.ValidationException('shalomAgencyId must not be sent for RETIRO');
            }
        }
        else if (dto.deliveryMethod === order_status_enum_1.DeliveryMethod.ENVIO) {
            if (!dto.shalomAgencyId) {
                throw new domain_exception_1.ValidationException('shalomAgencyId is required for ENVIO');
            }
            if (dto.pickupLocationId) {
                throw new domain_exception_1.ValidationException('pickupLocationId must not be sent for ENVIO');
            }
        }
    }
}
exports.DeliveryParamsValidationHandler = DeliveryParamsValidationHandler;
class BillingRulesValidationHandler extends CheckoutValidationHandler {
    validate(context) {
        const { billing } = context.dto;
        if (billing.receiptType === order_status_enum_1.ReceiptType.FACTURA) {
            if (billing.documentType !== order_status_enum_1.BillingDocumentType.RUC || billing.documentNumber.length !== 11) {
                throw new domain_exception_1.ValidationException('FACTURA requires a valid 11-digit RUC');
            }
            if (!billing.taxAddress) {
                throw new domain_exception_1.ValidationException('FACTURA requires taxAddress (dirección fiscal)');
            }
        }
        else if (billing.documentType === order_status_enum_1.BillingDocumentType.DNI &&
            billing.documentNumber.length !== 8) {
            throw new domain_exception_1.ValidationException('BOLETA with DNI requires an 8-digit number');
        }
    }
}
exports.BillingRulesValidationHandler = BillingRulesValidationHandler;
class StockAvailabilityValidationHandler extends CheckoutValidationHandler {
    validate(context) {
        for (const item of context.cart.items) {
            const available = item.product.inventory
                ? item.product.inventory.stock - item.product.inventory.reservedStock
                : 0;
            if (available < item.quantity) {
                throw new domain_exception_1.BusinessRuleViolationException(`Insufficient stock for ${item.product.name}. Available: ${available}, required: ${item.quantity}`);
            }
        }
    }
}
exports.StockAvailabilityValidationHandler = StockAvailabilityValidationHandler;
let CheckoutValidationChain = class CheckoutValidationChain {
    head;
    constructor() {
        const cartHandler = new CartActiveValidationHandler();
        const deliveryHandler = new DeliveryParamsValidationHandler();
        const billingHandler = new BillingRulesValidationHandler();
        const stockHandler = new StockAvailabilityValidationHandler();
        cartHandler.setNext(deliveryHandler).setNext(billingHandler).setNext(stockHandler);
        this.head = cartHandler;
    }
    async validate(context) {
        await this.head.handle(context);
    }
};
exports.CheckoutValidationChain = CheckoutValidationChain;
exports.CheckoutValidationChain = CheckoutValidationChain = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], CheckoutValidationChain);
//# sourceMappingURL=checkout-validation.chain.js.map