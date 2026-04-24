import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { restaurantAdaptersProviders } from './infrastructure/adapters/restaurant-adapter.token';
import { pricingRulesProviders } from './pricing/rules/pricing-rules.providers';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    restaurantAdaptersProviders,
    ...pricingRulesProviders,
  ],
};
