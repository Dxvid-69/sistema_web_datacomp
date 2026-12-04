import { CheckoutService } from '../../application/services/checkout.service';
import { CheckoutResponseDto, CreateCheckoutRequestDto } from '../dto/checkout.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
export declare class CheckoutController {
    private readonly checkoutService;
    constructor(checkoutService: CheckoutService);
    createCheckout(dto: CreateCheckoutRequestDto, user: CurrentUserPayload): Promise<CheckoutResponseDto>;
}
