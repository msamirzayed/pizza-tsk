import { InjectionToken } from '@angular/core';
import {
  PlatformDiscountRule,
  RestaurantDiscountRule,
} from './discount-rule';

/**
 * Multi-provider token for restaurant-scoped discount rules.
 * Register additional rules without modifying the pricing engine, e.g.:
 *
 *   { provide: RESTAURANT_DISCOUNT_RULE, useClass: MyRule, multi: true }
 */
export const RESTAURANT_DISCOUNT_RULE = new InjectionToken<
  RestaurantDiscountRule[]
>('RESTAURANT_DISCOUNT_RULE');

/**
 * Multi-provider token for platform-wide discount rules.
 * Register additional rules without modifying the pricing engine, e.g.:
 *
 *   { provide: PLATFORM_DISCOUNT_RULE, useClass: MyRule, multi: true }
 */
export const PLATFORM_DISCOUNT_RULE = new InjectionToken<PlatformDiscountRule[]>(
  'PLATFORM_DISCOUNT_RULE'
);
