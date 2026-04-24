import { Injectable, inject } from '@angular/core';
import { Pizza } from '../../domain/pizza/pizza.model';
import { PizzaListingItem } from '../../domain/pizza/pizza-listing.model';
import { Resturant } from '../../domain/resturant/resturant.model';
import { RestaurantAdapter } from '../adapters/restaurant-adapter';
import { RESTAURANT_ADAPTER } from '../adapters/restaurant-adapter.token';

@Injectable({ providedIn: 'root' })
export class RestaurantRepository {
  private readonly adapters = inject(RESTAURANT_ADAPTER);

  getAllRestaurants(): Resturant[] {
    return this.adapters.map((adapter) => adapter.fetchRestaurants());
  }

  getRestaurantById(restaurantId: number): Resturant | undefined {
    return this.getAllRestaurants().find((r) => r.id === restaurantId);
  }

  getPizzaById(restaurantId: number, pizzaId: number): Pizza | undefined {
    const adapter = this.findAdapterByRestaurantId(restaurantId);
    return adapter
      ?.fetchPizzas()
      .find((p) => p.id === pizzaId);
  }

  getUnifiedPizzaListing(): PizzaListingItem[] {
    return this.adapters.flatMap((adapter) => {
      const restaurant = adapter.fetchRestaurants();
      return adapter.fetchPizzas().map((pizza) => ({
        pizzaId: String(pizza.id),
        pizzaName: pizza.name,
        restaurantId: String(restaurant.id),
        restaurantName: restaurant.name,
        estimatedDeliveryMinutes: restaurant.estimatedDeliveryMinutes,
        basePrice: pizza.basePrice,
      }));
    });
  }

  private findAdapterByRestaurantId(
    restaurantId: number
  ): RestaurantAdapter | undefined {
    return this.adapters.find(
      (adapter) => adapter.fetchRestaurants().id === restaurantId
    );
  }
}
