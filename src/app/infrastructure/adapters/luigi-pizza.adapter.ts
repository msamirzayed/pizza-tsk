import { Injectable } from '@angular/core';
import { Pizza } from '../../domain/pizza/pizza.model';
import { Resturant } from '../../domain/resturant/resturant.model';
import { LUIGI_RAW } from '../mock-data/luigi-pizza.mock';
import { RestaurantAdapter } from './restaurant-adapter';

const LUIGI_RESTAURANT_ID = 2;

@Injectable({ providedIn: 'root' })
export class LuigiPizzaAdapter implements RestaurantAdapter {
  fetchRestaurants(): Resturant {
    return {
      id: LUIGI_RESTAURANT_ID,
      name: LUIGI_RAW.displayName,
      maxToppings: LUIGI_RAW.rules.maxToppings,
      estimatedDeliveryMinutes: LUIGI_RAW.etaMinutes,
      toppingPrice: LUIGI_RAW.rules.toppingFee,
      discountRules: {
        buyMoreSaveMore: {
          minPizzas: LUIGI_RAW.discountPolicy.minQuantity,
          percentOff: LUIGI_RAW.discountPolicy.discountPct,
        },
      },
    };
  }

  fetchPizzas(): Pizza[] {
    return LUIGI_RAW.catalog.map((item, index) => ({
      id: index + 1,
      restaurantId: LUIGI_RESTAURANT_ID,
      name: item.title,
      basePrice: item.cost,
      description: item.title,
      imageUrl: item.picture,
    }));
  }
}
