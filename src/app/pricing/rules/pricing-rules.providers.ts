import { Provider } from '@angular/core';
import {
  PLATFORM_DISCOUNT_RULE,
  RESTAURANT_DISCOUNT_RULE,
} from './discount-rule.token';
import { FirstTimeCustomerRule } from './first-time-customer.rule';
import { LargeOrderRule } from './large-order.rule';
import { RestaurantBulkOrderRule } from './restaurant-bulk-order.rule';
import { RestaurantBuyMoreSaveMoreRule } from './restaurant-buy-more-save-more.rule';

/**
 * Default set of pricing rules registered via multi-providers.
 * Add new rules by appending more `{ provide, useExisting, multi: true }`
 * entries — the pricing engine does not need to be modified.
 */
export const pricingRulesProviders: Provider[] = [
  {
    provide: RESTAURANT_DISCOUNT_RULE,
    useExisting: RestaurantBulkOrderRule,
    multi: true,
  },
  {
    provide: RESTAURANT_DISCOUNT_RULE,
    useExisting: RestaurantBuyMoreSaveMoreRule,
    multi: true,
  },
  {
    provide: PLATFORM_DISCOUNT_RULE,
    useExisting: FirstTimeCustomerRule,
    multi: true,
  },
  {
    provide: PLATFORM_DISCOUNT_RULE,
    useExisting: LargeOrderRule,
    multi: true,
  },
];
