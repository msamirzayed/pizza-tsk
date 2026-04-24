 // id , name, maxToppings, estimatedDeliveryMinutes, toppingPrice, discountRules


export interface Resturant {
 readonly id: number;
 readonly name: string;
 readonly maxToppings: number;
 readonly estimatedDeliveryMinutes: number;
 readonly toppingPrice: number;
 readonly discountRules: RestaurantDiscountConfig;
}

export interface RestaurantDiscountConfig {

  readonly bulkOrder?: {thresholdAmount: number, percentOff: number};
  readonly buyMoreSaveMore?:{minPizzas:number; percentOff: number};

}