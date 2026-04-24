import { Injectable, computed, inject, signal } from '@angular/core';
import { CartItem } from '../../domain/cart/cart-item.model';
import { OrderSummary } from '../../domain/order/order.model';
import { ToppingId } from '../../domain/pizza/pizza.model';
import { RestaurantRepository } from '../../infrastructure/repositories/restaurant.repository';
import { PricingService } from '../../pricing/pricing.service';

export interface AddToCartRequest {
  readonly restaurantId: number;
  readonly pizzaId: number;
  readonly toppings?: readonly ToppingId[];
  readonly quantity?: number;
}

/**
 * Cart facade — single entry point for any feature that needs to read or
 * mutate the cart. Internally orchestrates the restaurant repository and
 * the pricing engine and exposes reactive state via signals.
 *
 * Features should depend ONLY on this facade, not on the underlying
 * repository or pricing service.
 */
@Injectable({ providedIn: 'root' })
export class CartFacade {
  private readonly restaurantRepo = inject(RestaurantRepository);
  private readonly pricing = inject(PricingService);

  private readonly _items = signal<CartItem[]>([]);
  private readonly _isFirstTimeCustomer = signal<boolean>(false);
  private nextLineId = 1;

  /** Reactive cart items (read-only signal). */
  readonly items = this._items.asReadonly();

  /** Total number of pizzas in the cart (sum of quantities). */
  readonly itemCount = computed(() =>
    this._items().reduce((sum, i) => sum + i.quantity, 0)
  );

  /** True when the cart has no items. */
  readonly isEmpty = computed(() => this._items().length === 0);

  /**
   * Live order summary: subtotal, restaurant discount, platform discount,
   * total and applied rules. Recomputes whenever items or the first-time
   * customer flag change.
   */
  readonly orderSummary = computed<OrderSummary>(() =>
    this.pricing.calculate(this._items(), {
      isFirstTimeCustomer: this._isFirstTimeCustomer(),
    })
  );

  /** Mark the current customer as first-time (or not). */
  setFirstTimeCustomer(value: boolean): void {
    this._isFirstTimeCustomer.set(value);
  }

  /**
   * Add a pizza to the cart. Looks up the restaurant + pizza, enforces
   * the restaurant's `maxToppings`, and computes `toppingsPrice` using
   * the restaurant's `toppingPrice`.
   */
  addItem(request: AddToCartRequest): void {
    const restaurant = this.restaurantRepo.getRestaurantById(
      request.restaurantId
    );
    if (!restaurant) {
      throw new Error(`Unknown restaurant: ${request.restaurantId}`);
    }

    const pizza = this.restaurantRepo.getPizzaById(
      request.restaurantId,
      request.pizzaId
    );
    if (!pizza) {
      throw new Error(
        `Unknown pizza ${request.pizzaId} for restaurant ${request.restaurantId}`
      );
    }

    const toppings = dedupe(request.toppings ?? []);
    if (toppings.length > restaurant.maxToppings) {
      throw new Error(
        `Restaurant "${restaurant.name}" allows at most ${restaurant.maxToppings} toppings`
      );
    }

    const quantity = Math.max(1, Math.floor(request.quantity ?? 1));
    const toppingsPrice = round2(toppings.length * restaurant.toppingPrice);

    const item: CartItem = {
      pizzaId: pizza.id,
      lineId: this.nextLineId++,
      restaurantId: restaurant.id,
      pizzaName: pizza.name,
      basePrice: pizza.basePrice,
      toppings,
      toppingsPrice,
      quantity,
    };

    this._items.update((items) => [...items, item]);
  }

  /** Update the quantity of an existing line. Removes the line if qty <= 0. */
  updateQuantity(lineId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeLine(lineId);
      return;
    }

    this._items.update((items) =>
      items.map((i) =>
        i.lineId === lineId ? { ...i, quantity: Math.floor(quantity) } : i
      )
    );
  }

  /** Replace the toppings of an existing line, re-validating against the restaurant. */
  updateToppings(lineId: number, toppings: readonly ToppingId[]): void {
    this._items.update((items) =>
      items.map((item) => {
        if (item.lineId !== lineId) {
          return item;
        }

        const restaurant = this.restaurantRepo.getRestaurantById(
          item.restaurantId
        );
        if (!restaurant) {
          return item;
        }

        const next = dedupe(toppings);
        if (next.length > restaurant.maxToppings) {
          throw new Error(
            `Restaurant "${restaurant.name}" allows at most ${restaurant.maxToppings} toppings`
          );
        }

        return {
          ...item,
          toppings: next,
          toppingsPrice: round2(next.length * restaurant.toppingPrice),
        };
      })
    );
  }

  /** Remove a single line from the cart. */
  removeLine(lineId: number): void {
    this._items.update((items) => items.filter((i) => i.lineId !== lineId));
  }

  /** Empty the cart. */
  clear(): void {
    this._items.set([]);
    this.nextLineId = 1;
  }

  /**
   * Snapshot the current cart as a final order. Pricing runs again to
   * guarantee the returned breakdown reflects the latest items.
   */
  placeOrder(): OrderSummary {
    if (this.isEmpty()) {
      throw new Error('Cannot place an order with an empty cart');
    }
    return this.orderSummary();
  }
}

function dedupe(toppings: readonly ToppingId[]): ToppingId[] {
  return Array.from(new Set(toppings));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
