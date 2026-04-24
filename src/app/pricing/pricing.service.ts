import { Injectable, inject } from '@angular/core';
import { CartItem } from '../domain/cart/cart-item.model';
import { OrderSummary, PriceBreakdown } from '../domain/order/order.model';
import { RestaurantRepository } from '../infrastructure/repositories/restaurant.repository';
import {
  DiscountResult,
  PlatformPricingContext,
  RestaurantPricingContext,
} from './rules/discount-rule';
import {
  PLATFORM_DISCOUNT_RULE,
  RESTAURANT_DISCOUNT_RULE,
} from './rules/discount-rule.token';

export interface PricingOptions {
  readonly isFirstTimeCustomer?: boolean;
}

/**
 * Pricing engine.
 *
 * Execution order:
 *   1. Compute per-line totals and the overall subtotal.
 *   2. Group items by restaurant and run every restaurant rule against
 *      its restaurant's slice (each rule runs independently on the
 *      ORIGINAL restaurant subtotal — order of registration does not
 *      change the discount each rule produces).
 *   3. Run platform rules on the (subtotal - sum(restaurantDiscounts))
 *      figure, again independently.
 *
 * Discounts are clamped so the total can never go below zero.
 */
@Injectable({ providedIn: 'root' })
export class PricingService {
  private readonly restaurantRules = inject(RESTAURANT_DISCOUNT_RULE);
  private readonly platformRules = inject(PLATFORM_DISCOUNT_RULE);
  private readonly restaurantRepo = inject(RestaurantRepository);

  calculate(
    items: readonly CartItem[],
    options: PricingOptions = {}
  ): OrderSummary {
    const subtotal = round2(items.reduce((sum, i) => sum + lineTotal(i), 0));

    const { restaurantDiscount, restaurantApplied } =
      this.runRestaurantRules(items);

    const discountedSubtotal = round2(
      Math.max(0, subtotal - restaurantDiscount)
    );

    const { platformDiscount, platformApplied } = this.runPlatformRules({
      items,
      subtotal,
      restaurantDiscountTotal: restaurantDiscount,
      discountedSubtotal,
      isFirstTimeCustomer: options.isFirstTimeCustomer ?? false,
    });

    const total = round2(Math.max(0, discountedSubtotal - platformDiscount));

    const breakdown: PriceBreakdown = {
      subtotal,
      restaurantDiscount,
      platformDiscount,
      total,
      appliedRules: [...restaurantApplied, ...platformApplied],
    };

    return { items, breakdown };
  }

  private runRestaurantRules(items: readonly CartItem[]): {
    restaurantDiscount: number;
    restaurantApplied: string[];
  } {
    const groups = groupByRestaurant(items);
    let total = 0;
    const applied: string[] = [];

    for (const [restaurantId, group] of groups) {
      const restaurant = this.restaurantRepo.getRestaurantById(restaurantId);
      if (!restaurant) {
        continue;
      }

      const restaurantSubtotal = round2(
        group.reduce((sum, i) => sum + lineTotal(i), 0)
      );

      const ctx: RestaurantPricingContext = {
        items: group,
        subtotal: restaurantSubtotal,
        restaurant,
      };

      for (const rule of this.restaurantRules) {
        const result = rule.evaluate(ctx);
        accumulate(result, applied, (amount) => (total += amount));
      }
    }

    return { restaurantDiscount: round2(total), restaurantApplied: applied };
  }

  private runPlatformRules(ctx: PlatformPricingContext): {
    platformDiscount: number;
    platformApplied: string[];
  } {
    let total = 0;
    const applied: string[] = [];

    for (const rule of this.platformRules) {
      const result = rule.evaluate(ctx);
      accumulate(result, applied, (amount) => (total += amount));
    }

    return { platformDiscount: round2(total), platformApplied: applied };
  }
}

function lineTotal(item: CartItem): number {
  return (item.basePrice + item.toppingsPrice) * item.quantity;
}

function groupByRestaurant(
  items: readonly CartItem[]
): Map<number, CartItem[]> {
  const groups = new Map<number, CartItem[]>();
  for (const item of items) {
    const list = groups.get(item.restaurantId) ?? [];
    list.push(item);
    groups.set(item.restaurantId, list);
  }
  return groups;
}

function accumulate(
  result: DiscountResult,
  applied: string[],
  add: (amount: number) => void
): void {
  if (result.applied && result.amount > 0) {
    add(result.amount);
    applied.push(result.ruleName);
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
