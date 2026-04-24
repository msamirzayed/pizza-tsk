import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RestaurantRepository } from '../../infrastructure/repositories/restaurant.repository';
import { CartFacade } from './cart.facade';

@Component({
  selector: 'app-cart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <h1>Your cart</h1>

    @if (cart.isEmpty()) {
      <div class="card empty">
        <p>Your cart is empty.</p>
        <a routerLink="/pizzas">Browse pizzas →</a>
      </div>
    } @else {
      <div class="card">
        @for (item of cart.items(); track item.lineId) {
          <div class="line">
            <div class="line-info">
              <strong>{{ item.pizzaName }}</strong>
              <div class="muted">
                <span class="badge">⏱ {{ deliveryFor(item.restaurantId) }} min</span>
              </div>
              @if (item.toppings.length > 0) {
                <div class="muted">
                  Toppings: {{ item.toppings.join(', ') }}
                </div>
              }
            </div>
            <div class="row qty">
              <button type="button" (click)="dec(item.lineId, item.quantity)">−</button>
              <span>{{ item.quantity }}</span>
              <button type="button" (click)="inc(item.lineId, item.quantity)">+</button>
            </div>
            <div class="line-total">{{ lineTotal(item) | currency }}</div>
            <button type="button" class="remove" (click)="remove(item.lineId)">✕</button>
          </div>
        }
      </div>

      <div class="card summary">
        <h2>Summary</h2>
        <div class="row between">
          <span>Estimated delivery</span>
          <span>~ {{ maxDelivery() }} min</span>
        </div>
        <div class="row between">
          <span>Subtotal</span>
          <span>{{ summary().breakdown.subtotal | currency }}</span>
        </div>
        <div class="row between">
          <span>Restaurant discount</span>
          <span>−{{ summary().breakdown.restaurantDiscount | currency }}</span>
        </div>
        <div class="row between">
          <span>Platform discount</span>
          <span>−{{ summary().breakdown.platformDiscount | currency }}</span>
        </div>
        <hr />
        <div class="row between total">
          <strong>Total</strong>
          <strong>{{ summary().breakdown.total | currency }}</strong>
        </div>

        @if (summary().breakdown.appliedRules.length > 0) {
          <div class="muted rules">
            Applied: {{ summary().breakdown.appliedRules.join(', ') }}
          </div>
        }

        <div class="row actions">
          <button type="button" (click)="cart.clear()">Clear cart</button>
          <a routerLink="/checkout" class="checkout">Proceed to checkout →</a>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .empty {
        text-align: center;
      }
      .line {
        display: grid;
        grid-template-columns: 1fr auto auto auto;
        gap: 12px;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid var(--border);
      }
      .line:last-child {
        border-bottom: none;
      }
      .qty span {
        min-width: 24px;
        text-align: center;
      }
      .line-total {
        font-weight: 600;
        min-width: 70px;
        text-align: right;
      }
      .remove {
        border: none;
        background: transparent;
        color: var(--muted);
      }
      .remove:hover {
        color: var(--primary);
      }
      .summary {
        margin-top: 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .summary hr {
        border: none;
        border-top: 1px solid var(--border);
      }
      .row.between {
        justify-content: space-between;
      }
      .total {
        font-size: 18px;
      }
      .rules {
        margin-top: 4px;
      }
      .actions {
        margin-top: 12px;
        justify-content: space-between;
      }
      .checkout {
        font-weight: 600;
      }
    `,
  ],
})
export class CartComponent {
  protected readonly cart = inject(CartFacade);
  private readonly restaurantRepo = inject(RestaurantRepository);

  protected readonly summary = computed(() => this.cart.orderSummary());

  protected readonly maxDelivery = computed(() => {
    const items = this.cart.items();
    if (items.length === 0) {
      return 0;
    }
    return Math.max(
      ...items.map((i) => this.deliveryFor(i.restaurantId))
    );
  });

  protected deliveryFor(restaurantId: number): number {
    return (
      this.restaurantRepo.getRestaurantById(restaurantId)
        ?.estimatedDeliveryMinutes ?? 0
    );
  }

  protected lineTotal(item: { basePrice: number; toppingsPrice: number; quantity: number }): number {
    return (item.basePrice + item.toppingsPrice) * item.quantity;
  }

  protected inc(lineId: number, quantity: number): void {
    this.cart.updateQuantity(lineId, quantity + 1);
  }

  protected dec(lineId: number, quantity: number): void {
    this.cart.updateQuantity(lineId, quantity - 1);
  }

  protected remove(lineId: number): void {
    this.cart.removeLine(lineId);
  }
}
