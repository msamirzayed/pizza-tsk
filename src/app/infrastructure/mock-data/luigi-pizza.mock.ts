export const LUIGI_RAW = {
  id: 'luigi-002',
  displayName: "Luigi's Wood-Fired",
  etaMinutes: 45,
  rules: { maxToppings: 3, toppingFee: 2 },
  discountPolicy: { minQuantity: 3, discountPct: 15 },
  catalog: [
    { sku: 'L-HAW', title: 'Hawaiian', cost: 11, picture: '/assets/haw.png' },
    { sku: 'L-VEG', title: 'Veggie Supreme', cost: 12, picture: '/assets/veg.png' },
  ],
};
