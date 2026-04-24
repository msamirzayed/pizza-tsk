import { Injectable } from '@angular/core';
import { Pizza } from '../../domain/pizza/pizza.model';
import { Resturant } from '../../domain/resturant/resturant.model';
import { BELLA_RAW } from '../mock-data/bella-pizza.mock';
import { RestaurantAdapter } from './restaurant-adapter';

const BELLA_RESTAURANT_ID = 3;

@Injectable({ providedIn: 'root' })
export class BellaPizzaAdapter implements RestaurantAdapter {
  fetchRestaurants(): Resturant {
    return {
      id: BELLA_RESTAURANT_ID,
      name: BELLA_RAW.displayName,
      maxToppings: BELLA_RAW.rules.maxToppings,
      estimatedDeliveryMinutes: BELLA_RAW.etaMinutes,
      toppingPrice: BELLA_RAW.rules.toppingFee,
      discountRules: {
        buyMoreSaveMore: {
          minPizzas: BELLA_RAW.discountPolicy.minQuantity,
          percentOff: BELLA_RAW.discountPolicy.discountPct,
        },
      },
    };
  }

  fetchPizzas(): Pizza[] {
    return BELLA_RAW.catalog.map((item, index) => ({
      id: index + 1,
      restaurantId: BELLA_RESTAURANT_ID,
      name: item.title,
      basePrice: item.cost,
      description: item.title,
      imageUrl: item.picture,
    }));
  }
}
