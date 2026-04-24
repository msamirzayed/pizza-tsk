import { Injectable } from '@angular/core';
import {
  DiscountResult,
  PlatformDiscountRule,
  PlatformPricingContext,
} from './discount-rule';

/** Threshold and percentage for the platform-wide first-time customer discount. */
const FIRST_TIME_CUSTOMER_PERCENT_OFF = 10;

/**
 * Platform rule: applies a flat percentage discount when the order belongs
 * to a first-time customer. Independent from any restaurant rules.
 */
@Injectable({ providedIn: 'root' })
export class FirstTimeCustomerRule implements PlatformDiscountRule {
  readonly name = 'platform.firstTimeCustomer';

  evaluate(ctx: PlatformPricingContext): DiscountResult {
    if (!ctx.isFirstTimeCustomer) {
      return { ruleName: this.name, amount: 0, applied: false };
    }

    const amount = round2(
      (ctx.discountedSubtotal * FIRST_TIME_CUSTOMER_PERCENT_OFF) / 100
    );
    return { ruleName: this.name, amount, applied: amount > 0 };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
