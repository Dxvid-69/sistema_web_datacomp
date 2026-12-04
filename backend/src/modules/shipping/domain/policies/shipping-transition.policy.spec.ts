import { describe, expect, it } from 'vitest';
import { DeliveryMethod } from '../../../orders/domain/enums/order-status.enum';
import { ShippingStatus } from '../enums/shipping-status.enum';
import { ShippingTransitionPolicy } from './shipping-transition.policy';

describe('ShippingTransitionPolicy', () => {
  it('should allow valid progression for RETIRO (Store Pickup)', () => {
    // PENDING -> PREPARING
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.PENDING,
        ShippingStatus.PREPARING,
        DeliveryMethod.RETIRO,
      ),
    ).toBe(true);

    // PREPARING -> READY
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.PREPARING,
        ShippingStatus.READY,
        DeliveryMethod.RETIRO,
      ),
    ).toBe(true);

    // READY -> DELIVERED (Direct customer pickup at store)
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.READY,
        ShippingStatus.DELIVERED,
        DeliveryMethod.RETIRO,
      ),
    ).toBe(true);

    // Forbids HANDED_TO_SHALOM for RETIRO
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.READY,
        ShippingStatus.HANDED_TO_SHALOM,
        DeliveryMethod.RETIRO,
      ),
    ).toBe(false);
  });

  it('should allow valid progression for ENVIO (Shalom Agency)', () => {
    // PENDING -> PREPARING
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.PENDING,
        ShippingStatus.PREPARING,
        DeliveryMethod.ENVIO,
      ),
    ).toBe(true);

    // PREPARING -> READY
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.PREPARING,
        ShippingStatus.READY,
        DeliveryMethod.ENVIO,
      ),
    ).toBe(true);

    // READY -> HANDED_TO_SHALOM
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.READY,
        ShippingStatus.HANDED_TO_SHALOM,
        DeliveryMethod.ENVIO,
      ),
    ).toBe(true);

    // Forbids skipping straight to DELIVERED from READY for ENVIO
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.READY,
        ShippingStatus.DELIVERED,
        DeliveryMethod.ENVIO,
      ),
    ).toBe(false);

    // HANDED_TO_SHALOM -> DELIVERED
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.HANDED_TO_SHALOM,
        ShippingStatus.DELIVERED,
        DeliveryMethod.ENVIO,
      ),
    ).toBe(true);
  });

  it('should reject invalid backward or arbitrary transitions', () => {
    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.DELIVERED,
        ShippingStatus.PREPARING,
        DeliveryMethod.RETIRO,
      ),
    ).toBe(false);

    expect(
      ShippingTransitionPolicy.canAdvance(
        ShippingStatus.PENDING,
        ShippingStatus.DELIVERED,
        DeliveryMethod.ENVIO,
      ),
    ).toBe(false);
  });
});
