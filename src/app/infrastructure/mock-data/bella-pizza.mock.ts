export const BELLA_RAW = {
  id: 'bella-003',
  displayName: 'Bella Napoli',
  etaMinutes: 25,
  rules: { maxToppings: 6, toppingFee: 0.9 },
  discountPolicy: { minQuantity: 2, discountPct: 8 },
  catalog: [
    { sku: 'B-CAP', title: 'Capricciosa', cost: 11, picture: '/assets/capricciosa.png' },
    { sku: 'B-PF', title: 'Prosciutto e Funghi', cost: 10.5, picture: '/assets/prosciutto-funghi.png' },
    { sku: 'B-VEG', title: 'Vegetariana', cost: 9.75, picture: '/assets/vegetariana.png' },
  ],
};
