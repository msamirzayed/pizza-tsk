// id, restaurantId, name, basePrice, description, imageUrl

export interface Pizza {
  readonly id: number;
  readonly restaurantId: number;
  readonly name: string;
  readonly basePrice: number;
  readonly description: string;
  readonly imageUrl: string;
}

export type ToppingId = 'extra-cheese' | 'mushrooms' | 'jalapenos' | 'olives' ;

export interface Topping {
  readonly id: ToppingId;
  readonly name: string;
  readonly price: number;
}

export const AVAILABLE_TOPPINGS: readonly Topping[] = [
  { id: 'extra-cheese', name: 'Extra Cheese', price: 1.5 },
  { id: 'mushrooms', name: 'Mushrooms', price: 1.0 },
  { id: 'jalapenos', name: 'Jalapenos', price: 1.0 },
  { id: 'olives', name: 'Olives', price: 1.0 }
] as const;