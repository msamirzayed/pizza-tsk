import { ToppingId } from "../pizza/pizza.model";

export interface CartItem {
  readonly pizzaId: number;
  readonly lineId: number;
  readonly restaurantId: number;
  readonly pizzaName: string;
  readonly basePrice: number;
  readonly toppings: ToppingId[];
  readonly toppingsPrice: number;
  readonly quantity: number;
}