import { CreateCheckoutRequestDto } from '../../presentation/dto/checkout.dto';
export interface CheckoutValidationContext {
    dto: CreateCheckoutRequestDto;
    cart: any;
}
export declare abstract class CheckoutValidationHandler {
    private nextHandler;
    setNext(handler: CheckoutValidationHandler): CheckoutValidationHandler;
    handle(context: CheckoutValidationContext): Promise<void>;
    protected abstract validate(context: CheckoutValidationContext): Promise<void> | void;
}
export declare class CartActiveValidationHandler extends CheckoutValidationHandler {
    protected validate(context: CheckoutValidationContext): void;
}
export declare class DeliveryParamsValidationHandler extends CheckoutValidationHandler {
    protected validate(context: CheckoutValidationContext): void;
}
export declare class BillingRulesValidationHandler extends CheckoutValidationHandler {
    protected validate(context: CheckoutValidationContext): void;
}
export declare class StockAvailabilityValidationHandler extends CheckoutValidationHandler {
    protected validate(context: CheckoutValidationContext): void;
}
export declare class CheckoutValidationChain {
    private readonly head;
    constructor();
    validate(context: CheckoutValidationContext): Promise<void>;
}
