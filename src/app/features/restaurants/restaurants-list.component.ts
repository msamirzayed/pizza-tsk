import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RestaurantRepository } from '../../infrastructure/repositories/restaurant.repository';

@Component({
  selector: 'app-restaurants-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <h1>Pizzas</h1>
    <p class="muted">Browse pizzas across all our partner restaurants.</p>

    @if (pizzas().length === 0) {
      <div class="card">No pizzas available.</div>
    } @else {
      <div class="grid">
        @for (pizza of pizzas(); track pizza.pizzaId) {
          <a
            class="card pizza-card"
            [routerLink]="['/pizzas', pizza.restaurantId, pizza.pizzaId]"
          >
            <div class="pizza-emoji">🍕</div>
            <h3>{{ pizza.pizzaName }}</h3>
            <div class="muted">{{ pizza.restaurantName }}</div>
            <div class="row meta">
              <span class="badge">⏱ {{ pizza.estimatedDeliveryMinutes }} min</span>
              <span class="price">{{ pizza.basePrice | currency }}</span>
            </div>
          </a>
        }
      </div>
    }
  `,
  styles: [
    `
      .pizza-card {
        display: flex;
        flex-direction: column;
        gap: 6px;
        color: inherit;
        transition: transform 0.1s, box-shadow 0.15s;
      }
      .pizza-card:hover {
        text-decoration: none;
        transform: translateY(-2px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      }
      .pizza-emoji {
        font-size: 36px;
      }
      .meta {
        margin-top: 8px;
        justify-content: space-between;
      }
      .price {
        font-weight: 700;
        color: var(--primary);
      }
    `,
  ],
})
export class RestaurantsListComponent {
  private readonly restaurantRepo = inject(RestaurantRepository);

  readonly pizzas = computed(() => this.restaurantRepo.getUnifiedPizzaListing());
}
