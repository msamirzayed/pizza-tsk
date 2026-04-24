export const MARIO_RAW = {
  id: 'mario-001',
  displayName: "Mario's Pizza",
  etaMinutes: 30,
  rules: { maxToppings: 5, toppingFee: 1 },
  discountPolicy: { minQuantity: 3, discountPct: 10 },
  catalog: [
    { sku: 'M-MAR', title: 'Margherita', cost: 8.99, picture: '/assets/margherita.png' },
    { sku: 'M-PEP', title: 'Pepperoni', cost: 10.99, picture: '/assets/pepperoni.png' },
    { sku: 'M-QF', title: 'Quattro Formaggi', cost: 12.5, picture: '/assets/quattro.png' },
  ],
};
