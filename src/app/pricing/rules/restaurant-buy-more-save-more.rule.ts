import { Injectable } from '@angular/core';
import {
  DiscountResult,
  RestaurantDiscountRule,
  RestaurantPricingContext,
} from './discount-rule';

/**
 * Restaurant rule: when the customer orders at least N pizzas from a given
 * restaurant, apply a percentage discount on that restaurant's subtotal.
 * Configured per restaurant via `Resturant.discountRules.buyMoreSaveMore`.
 */
@Injectable({ providedIn: 'root' })
export class RestaurantBuyMoreSaveMoreRule implements RestaurantDiscountRule {
  readonly name = 'restaurant.buyMoreSaveMore';

  evaluate(ctx: RestaurantPricingContext): DiscountResult {
    const config = ctx.restaurant.discountRules.buyMoreSaveMore;
    if (!config) {
      return { ruleName: this.name, amount: 0, applied: false };
    }

    const totalQuantity = ctx.items.reduce((sum, i) => sum + i.quantity, 0);
    if (totalQuantity < config.minPizzas) {
      return { ruleName: this.name, amount: 0, applied: false };
    }

    const amount = round2((ctx.subtotal * config.percentOff) / 100);
    return { ruleName: this.name, amount, applied: amount > 0 };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
