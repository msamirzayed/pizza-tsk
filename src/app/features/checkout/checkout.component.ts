import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderSummary } from '../../domain/order/order.model';
import { CartFacade } from '../cart/cart.facade';

@Component({
  selector: 'app-checkout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <h1>Checkout</h1>

    @if (order(); as o) {
      <div class="card success">
        <div class="check">✅</div>
        <h2>Order placed</h2>
        <p>{{ o.items.length }} item(s) ordered.</p>
        <p class="total">Total charged: <strong>{{ o.breakdown.total | currency }}</strong></p>
        <a routerLink="/pizzas">Order again →</a>
      </div>
    } @else {
      <div class="card">
        <p>Ready to place your order?</p>
        <button
          type="button"
          class="primary"
          (click)="placeOrder()"
          [disabled]="cart.isEmpty()"
        >
          Place order
        </button>
      </div>
    }
  `,
  styles: [
    `
      .success {
        text-align: center;
      }
      .check {
        font-size: 48px;
      }
      .total {
        font-size: 18px;
      }
    `,
  ],
})
export class CheckoutComponent {
  protected readonly cart = inject(CartFacade);
  protected readonly order = signal<OrderSummary | null>(null);

  protected placeOrder(): void {
    this.order.set(this.cart.placeOrder());
    this.cart.clear();
  }
}
