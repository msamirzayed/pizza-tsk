import { CartItem } from "../cart/cart-item.model";

export interface PriceBreakdown {
  readonly subtotal:number;
  readonly restaurantDiscount:number;
  readonly platformDiscount:number;
  readonly total:number;
  readonly appliedRules:readonly string[];
}

export interface OrderSummary {
  readonly items: readonly CartItem[];
  readonly breakdown: PriceBreakdown;
}