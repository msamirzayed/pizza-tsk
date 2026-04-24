import { InjectionToken, Provider } from '@angular/core';
import { BellaPizzaAdapter } from './bella-pizza.adapter';
import { LuigiPizzaAdapter } from './luigi-pizza.adapter';
import { MarioPizzaAdapter } from './mario-pizza.adapter';
import { RestaurantAdapter } from './restaurant-adapter';

export const RESTAURANT_ADAPTER = new InjectionToken<RestaurantAdapter[]>(
  'RestaurantAdapter'
);

export const restaurantAdaptersProviders: Provider = {
  provide: RESTAURANT_ADAPTER,
  useFactory: (
    mario: MarioPizzaAdapter,
    luigi: LuigiPizzaAdapter,
    bella: BellaPizzaAdapter
  ): RestaurantAdapter[] => [mario, luigi, bella],
  deps: [MarioPizzaAdapter, LuigiPizzaAdapter, BellaPizzaAdapter],
};
