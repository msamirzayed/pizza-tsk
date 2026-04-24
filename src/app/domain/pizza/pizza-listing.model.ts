export interface PizzaListingItem {
  readonly pizzaId: string;
  readonly pizzaName: string;
  readonly restaurantId: string;
  readonly restaurantName: string;
  readonly estimatedDeliveryMinutes: number;
  readonly basePrice: number;

}