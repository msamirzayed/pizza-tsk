import { Injectable } from '@angular/core';
import {
  DiscountResult,
  RestaurantDiscountRule,
  RestaurantPricingContext,
} from './discount-rule';

/**
 * Restaurant rule: when the per-restaurant subtotal exceeds a threshold,
 * apply a percentage discount. Configured per restaurant via
 * `Resturant.discountRules.bulkOrder`.
 */
@Injectable({ providedIn: 'root' })
export class RestaurantBulkOrderRule implements RestaurantDiscountRule {
  readonly name = 'restaurant.bulkOrder';

  evaluate(ctx: RestaurantPricingContext): DiscountResult {
    const config = ctx.restaurant.discountRules.bulkOrder;
    if (!config) {
      return { ruleName: this.name, amount: 0, applied: false };
    }

    if (ctx.subtotal < config.thresholdAmount) {
      return { ruleName: this.name, amount: 0, applied: false };
    }

    const amount = round2((ctx.subtotal * config.percentOff) / 100);
    return { ruleName: this.name, amount, applied: amount > 0 };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
