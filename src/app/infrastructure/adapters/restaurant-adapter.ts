import { Pizza } from "../../domain/pizza/pizza.model";
import { Resturant } from "../../domain/resturant/resturant.model";

export interface RestaurantAdapter {
  fetchRestaurants(): Resturant;
  fetchPizzas(): Pizza[];
}