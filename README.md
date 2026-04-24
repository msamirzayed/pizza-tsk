## Project Documentation

### Tech stack
- Angular (standalone components, signals, new `@if`/`@for` control flow)
- `OnPush` change detection everywhere
- Lazy-loaded routes with router component input binding
- Plain SCSS for styling (no UI library)

### Architecture (layered)
```
domain/          Pure TypeScript models — no Angular, no I/O
infrastructure/  Adapters + repositories that talk to "external" partners
pricing/         Pricing engine + pluggable discount rules
features/        UI features (presentation + a thin facade)
core/ shared/    Reserved for cross-cutting code
```
Dependency direction: `features → pricing/infrastructure → domain`.
Domain depends on nothing.

### Folder structure
```
src/app/
├── app.component.{ts,html,scss}      App shell (nav + cart badge + outlet)
├── app.config.ts                     Providers (router, adapters, rules)
├── app.routes.ts                     Lazy routes
│
├── domain/                           Models only
│   ├── cart/cart-item.model.ts
│   ├── order/order.model.ts          OrderSummary, PriceBreakdown
│   ├── pizza/pizza.model.ts          Pizza, Topping, AVAILABLE_TOPPINGS
│   ├── pizza/pizza-listing.model.ts  Unified listing shape
│   └── resturant/resturant.model.ts  Restaurant + per-restaurant rules
│
├── infrastructure/
│   ├── mock-data/                    Per-partner raw API mocks
│   │   ├── mario-pizza.mock.ts
│   │   ├── luigi-pizza.mock.ts
│   │   └── bella-pizza.mock.ts
│   ├── adapters/                     Map raw → domain (RestaurantAdapter)
│   │   ├── restaurant-adapter.ts        Interface
│   │   ├── restaurant-adapter.token.ts  DI token + multi-provider factory
│   │   ├── mario-pizza.adapter.ts
│   │   ├── luigi-pizza.adapter.ts
│   │   └── bella-pizza.adapter.ts
│   └── repositories/
│       └── restaurant.repository.ts  Aggregates all adapters; exposes
│                                     getAllRestaurants, getRestaurantById,
│                                     getPizzaById, getUnifiedPizzaListing
│
├── pricing/
│   ├── pricing.service.ts            Engine: subtotal → restaurant rules → platform rules
│   └── rules/
│       ├── discount-rule.ts          Rule contracts + pricing contexts
│       ├── discount-rule.token.ts    RESTAURANT_DISCOUNT_RULE / PLATFORM_DISCOUNT_RULE
│       ├── pricing-rules.providers.ts  Default rule registration (multi-providers)
│       ├── restaurant-bulk-order.rule.ts
│       ├── restaurant-buy-more-save-more.rule.ts
│       ├── first-time-customer.rule.ts
│       └── large-order.rule.ts
│
└── features/
    ├── restaurants/restaurants-list.component.ts   Unified pizza listing
    ├── pizza-details/pizza-details.component.ts    Toppings + qty + add to cart
    ├── cart/
    │   ├── cart.facade.ts             Single entry point for UI
    │   └── cart.component.ts          Cart view (lines, summary, ETA)
    └── checkout/checkout.component.ts Place order + confirmation
```

### Key components & patterns

**Adapter pattern (`infrastructure/adapters/`)**
Each restaurant partner has its own raw API shape (`MARIO_RAW`, `LUIGI_RAW`, `BELLA_RAW`).
A `RestaurantAdapter` per partner maps that into the shared `Resturant` / `Pizza`
domain models. Adapters are aggregated via the `RESTAURANT_ADAPTER` injection
token — adding a new partner = new adapter + register in the token factory.

**Repository (`RestaurantRepository`)**
Single read API over all adapters. Builds the unified pizza listing by
fan-out across adapters. The rest of the app never imports an adapter
directly.

**Pricing engine (`PricingService` + rules)**
- Step 1: compute subtotal from cart lines.
- Step 2: group items by restaurant, run every `RestaurantDiscountRule`
  against each group (uses that restaurant's config).
- Step 3: run every `PlatformDiscountRule` on `subtotal − restaurantDiscount`.
- Total is clamped to `>= 0`. Returns an `OrderSummary` with a
  `PriceBreakdown` (subtotal, restaurant discount, platform discount,
  total, applied rule names).

Rules are registered via two multi-provider tokens
(`RESTAURANT_DISCOUNT_RULE`, `PLATFORM_DISCOUNT_RULE`) so new rules can
be added without touching the engine:
```ts
{ provide: RESTAURANT_DISCOUNT_RULE, useExisting: MyRule, multi: true }
```

**Facade pattern (`CartFacade`)**
Single `Injectable` exposing signals (`items`, `itemCount`, `isEmpty`,
`orderSummary`) and commands (`addItem`, `updateQuantity`,
`updateToppings`, `removeLine`, `clear`, `placeOrder`,
`setFirstTimeCustomer`). Internally orchestrates `RestaurantRepository`
and `PricingService` so UI components depend only on the facade.

**Routing**
`/` → `/pizzas` (listing) → `/pizzas/:restaurantId/:pizzaId` (details)
→ `/cart` → `/checkout`. All routes are lazy-loaded; `**` wildcard
redirects to `/pizzas`.

### Adding things

- **New restaurant partner**: add a `*.mock.ts` raw object, a
  `*-pizza.adapter.ts` mapping it to domain, register the adapter in
  [restaurant-adapter.token.ts](src/app/infrastructure/adapters/restaurant-adapter.token.ts).
- **New discount rule**: implement `RestaurantDiscountRule` or
  `PlatformDiscountRule`, then add a multi-provider entry in
  [pricing-rules.providers.ts](src/app/pricing/rules/pricing-rules.providers.ts).
- **New topping**: extend `ToppingId` and `AVAILABLE_TOPPINGS` in
  [pizza.model.ts](src/app/domain/pizza/pizza.model.ts).
