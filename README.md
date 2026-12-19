# TDB Vazhipadu Booking

A small vazhipadu (temple offering) booking app for a temple board. Devotees pick a temple, browse its offerings, fill a cart and place an order. Temple staff look up, filter and cancel orders.

There is no real backend. A typed mock API in `src/api/` keeps its data in memory and behaves like a network: every call takes a random 200 to 1000 ms and fails 10% of the time by default.

## Stack

- Vite, React, TypeScript in `strict` mode
- Tailwind CSS v4 through `@tailwindcss/vite`
- `react-router` for routing and URL state
- `@tanstack/react-query` for server state, loading, errors and retry
- `zustand` with `persist` for the cart
- `react-hook-form`, `zod` and `@hookform/resolvers` for forms
- `date-fns` for dates, `@faker-js/faker` for seed data
- Vitest, React Testing Library, `user-event`, `jest-dom` and `jsdom` for tests
- Oxlint for linting

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually http://localhost:5173.

## Scripts

```bash
npm test             # run the tests in watch mode
npm test -- --run    # run the tests once
npm run lint         # lint the code
npm run build        # type check and build for production
npm run preview      # serve the production build
```

## Mock API

`src/api/client.ts` exports `getTemples`, `getOfferings(templeId)`, `createOrder(request)`, `getOrders(query)`, `cancelOrder(orderId)` and `apiConfig`.

`apiConfig` holds `minDelayMs` (200), `maxDelayMs` (1000) and `failureRate` (0.1). All three are writable, so tests set the delay to 0 and the failure rate to 0 or 1.

`getOrders` accepts `status`, `date` (the offering date, `yyyy-MM-dd`), `phone` (matches any part of the number), `page` and `pageSize` (default 10), and returns `{ items, total, page, pageSize }` with the newest orders first.

The seed has three temples with 8 to 10 offerings each, including Pushpanjali at ₹30 and Archana at ₹50 and some inactive offerings, plus 50 generated orders.

## Folder structure

```
src/
  api/          mock API: types.ts, seed.ts, client.ts
  components/   reusable UI pieces
  pages/        one file per screen
  store/        zustand stores
  lib/          small shared constants and formatters
  test/         test setup
```

Tests sit next to the file they test as `Name.test.tsx`.

## Pull requests

- P1 Offerings list: https://github.com/MIDUNRAJL2000/tdb-vazhipadu-frontend/pull/6

- P2 Offering cart and order form: https://github.com/MIDUNRAJL2000/tdb-vazhipadu-frontend/pull/8

- P3 Order confirmation: https://github.com/MIDUNRAJL2000/tdb-vazhipadu-frontend/pull/9

- P4 Orders list: https://github.com/MIDUNRAJL2000/tdb-vazhipadu-frontend/pull/7

- P5 Mobile and accessibility: https://github.com/MIDUNRAJL2000/tdb-vazhipadu-frontend/pull/10
