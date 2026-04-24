import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pizzas' },
  {
    path: 'pizzas',
    loadComponent: () =>
      import('./features/restaurants/restaurants-list.component').then(
        (m) => m.RestaurantsListComponent
      ),
  },
  {
    path: 'pizzas/:restaurantId/:pizzaId',
    loadComponent: () =>
      import('./features/pizza-details/pizza-details.component').then(
        (m) => m.PizzaDetailsComponent
      ),
  },
  {
    path: 'cart',
    loadComponent: () =>
      import('./features/cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('./features/checkout/checkout.component').then(
        (m) => m.CheckoutComponent
      ),
  },
  { path: '**', redirectTo: 'pizzas' },
];
