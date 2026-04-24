import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AVAILABLE_TOPPINGS, ToppingId } from '../../domain/pizza/pizza.model';
import { CartFacade } from '../cart/cart.facade';
import { RestaurantRepository } from '../../infrastructure/repositories/restaurant.repository';

@Component({
  selector: 'app-pizza-details',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, RouterLink],
  template: `
    @if (pizza(); as p) {
      @if (restaurant(); as r) {
        <a routerLink="/pizzas" class="back">← Back to pizzas</a>

        <div class="card details">
          <div class="hero">🍕</div>
          <div class="info">
            <h1>{{ p.name }}</h1>
            <div class="muted">
              {{ r.name }} · ⏱ {{ r.estimatedDeliveryMinutes }} min
            </div>
            <p>{{ p.description }}</p>
            <div class="price">{{ p.basePrice | currency }}</div>
          </div>
        </div>

        <div class="card">
          <div class="row between">
            <h2>Toppings</h2>
            <span class="muted">
              Max {{ r.maxToppings }} · {{ r.toppingPrice | currency }} each
            </span>
          </div>
          <div class="toppings">
            @for (topping of availableToppings; track topping.id) {
              <label
                class="topping"
                [class.selected]="isSelected(topping.id)"
                [class.disabled]="isDisabled(topping.id)"
              >
                <input
                  type="checkbox"
                  [checked]="isSelected(topping.id)"
                  [disabled]="isDisabled(topping.id)"
                  (change)="toggleTopping(topping.id)"
                />
                {{ topping.name }}
              </label>
            }
          </div>
        </div>

        <div class="card row between footer">
          <div class="row">
            <label class="muted" for="qty">Qty</label>
            <input
              id="qty"
              type="number"
              min="1"
              [value]="quantity()"
              (input)="setQuantity($any($event.target).valueAsNumber)"
            />
          </div>
          <div class="total">
            Total: <strong>{{ lineTotal() | currency }}</strong>
          </div>
          <button type="button" class="primary" (click)="addToCart()">
            Add to cart
          </button>
        </div>
      }
    } @else {
      <div class="card">
        <p>Pizza not found.</p>
        <a routerLink="/pizzas">← Back to pizzas</a>
      </div>
    }
  `,
  styles: [
    `
      .back {
        display: inline-block;
        margin-bottom: 12px;
      }
      .details {
        display: flex;
        gap: 20px;
        align-items: center;
        margin-bottom: 16px;
      }
      .hero {
        font-size: 72px;
        line-height: 1;
      }
      .info {
        flex: 1;
      }
      .price {
        margin-top: 8px;
        font-size: 22px;
        font-weight: 700;
        color: var(--primary);
      }
      .card + .card {
        margin-top: 12px;
      }
      .row.between {
        justify-content: space-between;
      }
      .toppings {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;
      }
      .topping {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border: 1px solid var(--border);
        border-radius: 999px;
        cursor: pointer;
        background: var(--surface);
      }
      .topping.selected {
        border-color: var(--primary);
        background: rgba(192, 57, 43, 0.08);
        color: var(--primary);
      }
      .topping.disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .footer .total {
        font-size: 16px;
      }
    `,
  ],
})
export class PizzaDetailsComponent {
  private readonly restaurantRepo = inject(RestaurantRepository);
  private readonly cart = inject(CartFacade);
  private readonly router = inject(Router);

  readonly restaurantId = input.required({ transform: numberAttribute });
  readonly pizzaId = input.required({ transform: numberAttribute });

  readonly availableToppings = AVAILABLE_TOPPINGS;

  private readonly selected = signal<ToppingId[]>([]);
  readonly quantity = signal<number>(1);

  readonly restaurant = computed(() =>
    this.restaurantRepo.getRestaurantById(this.restaurantId())
  );

  readonly pizza = computed(() =>
    this.restaurantRepo.getPizzaById(this.restaurantId(), this.pizzaId())
  );

  readonly toppingsPrice = computed(() => {
    const r = this.restaurant();
    if (!r) {
      return 0;
    }
    return round2(this.selected().length * r.toppingPrice);
  });

  readonly lineTotal = computed(() => {
    const p = this.pizza();
    if (!p) {
      return 0;
    }
    return round2((p.basePrice + this.toppingsPrice()) * this.quantity());
  });

  isSelected(id: ToppingId): boolean {
    return this.selected().includes(id);
  }

  isDisabled(id: ToppingId): boolean {
    const r = this.restaurant();
    if (!r) {
      return true;
    }
    return !this.isSelected(id) && this.selected().length >= r.maxToppings;
  }

  toggleTopping(id: ToppingId): void {
    this.selected.update((current) =>
      current.includes(id)
        ? current.filter((t) => t !== id)
        : [...current, id]
    );
  }

  setQuantity(value: number): void {
    if (Number.isFinite(value) && value > 0) {
      this.quantity.set(Math.floor(value));
    }
  }

  addToCart(): void {
    this.cart.addItem({
      restaurantId: this.restaurantId(),
      pizzaId: this.pizzaId(),
      toppings: this.selected(),
      quantity: this.quantity(),
    });
    this.router.navigate(['/cart']);
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
