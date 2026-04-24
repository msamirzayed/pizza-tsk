import { Injectable } from '@angular/core';
import {
  DiscountResult,
  PlatformDiscountRule,
  PlatformPricingContext,
} from './discount-rule';

/**
 * Platform-wide thresholds for the large order discount.
 * Applied on the subtotal AFTER restaurant discounts.
 */
const LARGE_ORDER_THRESHOLD = 100;
const LARGE_ORDER_PERCENT_OFF = 5;

/**
 * Platform rule: when the (post restaurant-discount) order subtotal is at
 * least the threshold, apply a percentage off. Independent from restaurant rules.
 */
@Injectable({ providedIn: 'root' })
export class LargeOrderRule implements PlatformDiscountRule {
  readonly name = 'platform.largeOrder';

  evaluate(ctx: PlatformPricingContext): DiscountResult {
    if (ctx.discountedSubtotal < LARGE_ORDER_THRESHOLD) {
      return { ruleName: this.name, amount: 0, applied: false };
    }

    const amount = round2(
      (ctx.discountedSubtotal * LARGE_ORDER_PERCENT_OFF) / 100
    );
    return { ruleName: this.name, amount, applied: amount > 0 };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
