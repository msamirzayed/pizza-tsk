import { Injectable } from '@angular/core';
import { Pizza } from '../../domain/pizza/pizza.model';
import { Resturant } from '../../domain/resturant/resturant.model';
import { MARIO_RAW } from '../mock-data/mario-pizza.mock';
import { RestaurantAdapter } from './restaurant-adapter';

const MARIO_RESTAURANT_ID = 1;

@Injectable({ providedIn: 'root' })
export class MarioPizzaAdapter implements RestaurantAdapter {
  fetchRestaurants(): Resturant {
    return {
      id: MARIO_RESTAURANT_ID,
      name: MARIO_RAW.displayName,
      maxToppings: MARIO_RAW.rules.maxToppings,
      estimatedDeliveryMinutes: MARIO_RAW.etaMinutes,
      toppingPrice: MARIO_RAW.rules.toppingFee,
      discountRules: {
        buyMoreSaveMore: {
          minPizzas: MARIO_RAW.discountPolicy.minQuantity,
          percentOff: MARIO_RAW.discountPolicy.discountPct,
        },
      },
    };
  }

  fetchPizzas(): Pizza[] {
    return MARIO_RAW.catalog.map((item, index) => ({
      id: index + 1,
      restaurantId: MARIO_RESTAURANT_ID,
      name: item.title,
      basePrice: item.cost,
      description: item.title,
      imageUrl: item.picture,
    }));
  }
}
