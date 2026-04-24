import { CartItem } from '../../domain/cart/cart-item.model';
import { Resturant } from '../../domain/resturant/resturant.model';

/**
 * Result returned by every discount rule.
 * - `amount` is always a positive discount amount (in currency units).
 * - When a rule does not apply, return `{ applied: false, amount: 0 }`.
 */
export interface DiscountResult {
  readonly ruleName: string;
  readonly amount: number;
  readonly applied: boolean;
}

/** Context shared by all rule kinds. */
export interface BasePricingContext {
  readonly items: readonly CartItem[];
  readonly subtotal: number;
}

/** Context for rules scoped to a single restaurant. */
export interface RestaurantPricingContext extends BasePricingContext {
  readonly restaurant: Resturant;
}

/** Context for platform-wide rules, evaluated AFTER restaurant rules. */
export interface PlatformPricingContext extends BasePricingContext {
  /** Sum of all restaurant-level discounts already applied. */
  readonly restaurantDiscountTotal: number;
  /** Subtotal minus restaurant discounts (input to platform rules). */
  readonly discountedSubtotal: number;
  readonly isFirstTimeCustomer: boolean;
}

/** Restaurant-scoped discount rule (e.g. bulk order, buy-more-save-more). */
export interface RestaurantDiscountRule {
  readonly name: string;
  evaluate(ctx: RestaurantPricingContext): DiscountResult;
}

/** Platform-wide discount rule (e.g. first-time customer, large order). */
export interface PlatformDiscountRule {
  readonly name: string;
  evaluate(ctx: PlatformPricingContext): DiscountResult;
}
