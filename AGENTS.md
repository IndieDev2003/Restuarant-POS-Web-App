# AGENTS.md — Restro POS Engineering Handbook

This file is the canonical guide for AI coding agents and human contributors working on **Restro POS**. Read this before making architectural, dependency, database, authentication, payment, or UI/UX changes.

---

## 1. Product & Vision

**Restro POS** is a full-stack Restaurant Table Booking & Point of Sale web application built for fast-paced cashier workflows (dine-in table management, takeaway checkout, held carts, offline order queueing, cash drawer closing, and sales reporting).

It is architected to:
- Run as a **single unified Next.js App Router application** (no separate Express backend).
- Deploy cleanly on **Vercel** (stateless Node.js Route Handlers and Fluid Compute).
- Scale cleanly toward a **multi-provider payment stack** (Stripe, PayPal, Razorpay, PayU + Cash).
- Support a **future Electron desktop client** with minimal refactoring (hardware bridge, offline queue, Bearer token authentication).

---

## 2. Locked Technology Stack

| Layer | Technology | Notes |
| --- | --- | --- |
| **Package Manager** | **`pnpm`** (`pnpm@12.23.0`) | **Strict rule:** Use `pnpm` only. Never run `npm`, `yarn`, or `bun`, and never commit `package-lock.json` or `bun.lockb`. |
| **Framework** | **Next.js 16** (App Router, React 19, TypeScript strict) | Unified frontend UI and backend REST API Route Handlers under `src/app/api/**`. |
| **UI System** | **shadcn/ui** + **Radix UI** + **Tailwind CSS v4** + **Lucide Icons** | Configured via `components.json` and `src/app/globals.css`. Visual truth lives in `ui-ux/`. |
| **Authentication** | **Better Auth** (`better-auth`) | Uses `mongodbAdapter` (`better-auth/adapters/mongodb`), `nextCookies()` for web SSR/cookies, and `bearer()` plugin for future Electron desktop tokens. |
| **Database** | **MongoDB** | Mongoose (`src/lib/db.ts`, `src/models/*`) for POS domain models; native `mongodb` (`src/lib/mongodb.ts`) for Better Auth. Both share `MONGO_URI`. |
| **Payment Processors** | **Stripe, PayPal, Razorpay, PayU** | Unified pluggable interface under `src/lib/payments/`. Active default controlled by `PAYMENT_PROVIDER`. |
| **Linter** | **oxlint** (`.oxlintrc.json`) | Fast Rust-based linter via `pnpm lint`. Do **not** add ESLint. |
| **Hosting** | **Vercel** (`vercel.json`) | Stateless serverless functions. Mark DB/auth/payment API routes with `export const runtime = "nodejs"`. |
| **Future Desktop** | **Electron** (planned) | All hardware/offline operations must pass through `src/lib/platform/bridge.ts`. |

---

## 3. Repository Structure

```text
Restuarant-POS-Web-App/
├── AGENTS.md                        # This engineering handbook
├── README.md                        # Project overview & quickstart
├── components.json                  # shadcn/ui configuration (new-york, Lucide, Tailwind v4)
├── next.config.ts                   # Next.js configuration
├── postcss.config.mjs               # Tailwind v4 PostCSS plugin
├── tsconfig.json                    # TypeScript strict config with @/* -> ./src/*
├── .oxlintrc.json                   # oxlint configuration (replaces ESLint)
├── vercel.json                      # Vercel deployment configuration
├── .env.example                     # Environment variable template
├── public/
│   ├── favicon.svg
│   └── dishes/                      # Local overhead dish SVG illustrations
├── ui-ux/                           # CANONICAL UI/UX reference images (DO NOT DELETE)
└── src/
    ├── app/
    │   ├── globals.css              # Tailwind v4 @theme inline design tokens
    │   ├── layout.tsx               # Root layout (Inter font + PosShell)
    │   ├── page.tsx                 # Home — Product catalog & cart
    │   ├── customer/page.tsx        # Customers — Directory, spotlight, add form
    │   ├── table/page.tsx           # Tables — Occupancy grid, guest selector
    │   ├── orders/page.tsx          # Orders — History, On Hold, Offline Sync
    │   ├── payments/page.tsx        # Payments — Keypad (Cash) + Multi-provider checkout
    │   ├── cashier/page.tsx         # Cashier — Drawer summary, Today's Sale, History
    │   ├── reports/page.tsx         # Reports — KPI cards & SVG trend charts
    │   ├── settings/page.tsx        # Settings — Account & POS/Payment preferences
    │   ├── login/page.tsx           # Better Auth Sign In / Sign Up screen
    │   └── api/
    │       ├── health/route.ts                          # Health check
    │       ├── auth/[...all]/route.ts                   # Better Auth handler
    │       ├── customers/route.ts & [id]/route.ts       # Customers CRUD
    │       ├── items/route.ts & [id]/route.ts           # Menu Items CRUD
    │       ├── tables/route.ts & [id]/route.ts          # Tables CRUD & status
    │       ├── orders/route.ts & [id]/route.ts          # Orders CRUD & table sync
    │       └── payments/
    │           ├── providers/route.ts                   # List configured processors
    │           ├── create-intent/route.ts               # Create payment intent/order
    │           └── webhook/[provider]/route.ts          # Verify provider webhooks
    ├── components/
    │   ├── ui/                      # shadcn/ui primitives (Radix + cva + cn)
    │   └── pos/                     # Persistent shell (Header, SidebarRail, CartPanel, PosShell)
    ├── context/
    │   └── PosContext.tsx           # Client POS state (cart, customers, tables, orders, offline)
    ├── data/
    │   └── mock-pos-data.ts         # Initial POS seed data matching ui-ux/ screens
    ├── lib/
    │   ├── utils.ts                 # cn() class merger & formatCurrency()
    │   ├── db.ts                    # Cached Mongoose connection (domain models)
    │   ├── mongodb.ts               # Cached native MongoClient (Better Auth adapter)
    │   ├── api-response.ts          # ok(), fail(), isValidObjectId(), handleRouteError()
    │   ├── auth.ts                  # Better Auth server instance
    │   ├── auth-client.ts           # Better Auth React client
    │   ├── payments/
    │   │   ├── types.ts             # PaymentProvider interface & shared DTOs
    │   │   ├── index.ts             # Registry & env-driven resolver
    │   │   └── providers/           # stripe.ts, paypal.ts, razorpay.ts, payu.ts
    │   └── platform/
    │       └── bridge.ts            # Electron-ready hardware & offline storage bridge
    └── models/                      # Mongoose schemas (Customer, Item, Table, Order)
```

> **Rule:** Never delete or alter files inside `ui-ux/`.

---

## 4. UI/UX Design System (from `ui-ux/`)

Reference `ui-ux/POS for Restaurant Table Booking POS System UI UX-1.png` through `UI UX-8.png` when adding or updating any UI.

### Color Palette (`UI UX-5.png`)
| Token | Hex | Role |
| --- | --- | --- |
| Amber Sae | `#FC8019` | Primary brand accent, active CTA (`Select Table`, `Hold Cart`, `Add New Customer`) |
| Green Pantone | `#09AA29` | Success / pop / confirmation (`Proceed`, `Confirm Payment`, `Vacant`, `Print Invoice`) |
| Linen | `#FFF2E8` | Active nav rail fill, category highlight, order note callout, cart `Add` bar |
| Raisin Black | `#171826` | Primary text / headings |
| Spanish Gray | `#9F9F9E` | Secondary / muted text & inactive icons |
| Cultured White | `#F5F5F5` | App canvas & subtle separators |
| Status Accents | `#EF4444` / `#2563EB` / `#D4D4D8` | Occupied / Order on Hold / Disabled table bottom border bars |

### Typography (`UI UX-5.png`)
- **Typeface:** `Inter` loaded via `next/font/google` in `src/app/layout.tsx` (weights `400`, `500`, `600`, `700`, `800`).
- **Scale:** H1 `34px/800`, H2 `30px/600`, H3 `24px/600`, H4 `20px/600`, H5 `16px/600`, P1 `20px/500`, P2 `16px/400`, P3 `14px/400`, Caption `12px/500`.

### shadcn/ui Conventions
- Reuse primitives from `src/components/ui/*` (`Button`, `Input`, `Label`, `Textarea`, `Card`, `Badge`, `Tabs`, `Dialog`, `Popover`, `ScrollArea`, `Separator`, `Avatar`, `Table`, `Switch`).
- Compose classes with `cn()` from `@/lib/utils`.
- Button semantics: `default` = Amber Sae (`#FC8019`), `success` = Green Pantone (`#09AA29`), `secondary` = Linen (`#FFF2E8`), `outlineOrange` = Amber border.
- Add new shadcn components following `components.json` (`style: "new-york"`, `radix-ui` unified imports).

---

## 5. Backend & API Conventions

1. **Runtime & Vercel Compatibility**
   - Every Route Handler touching MongoDB, Better Auth, or Node `crypto` (payments/webhooks) MUST export:
     ```ts
     export const runtime = "nodejs";
     ```
   - Never keep mutable request/business state in module-level variables.
   - Read environment secrets lazily inside functions so `pnpm build` succeeds without `.env.local`.

2. **Database (MongoDB)**
   - Use `connectDB()` from `@/lib/db` in Mongoose-backed API routes.
   - Every Mongoose model in `src/models/` must guard against Next.js HMR overwrite:
     ```ts
     export default (mongoose.models.ModelName as Model<IM>) ||
       mongoose.model<IM>("ModelName", Schema);
     ```
   - Use `getMongoDb()` / `mongoClient` from `@/lib/mongodb` for Better Auth's `mongodbAdapter`.
   - Keep `mongodb` aligned with Mongoose's compatible `^6.20.0` driver line.

3. **Next.js 16 Dynamic Route Params**
   - Always type `params` as a `Promise` and `await` it:
     ```ts
     interface RouteContext { params: Promise<{ id: string }>; }
     const { id } = await context.params;
     ```

4. **Standard Response Envelope (`src/lib/api-response.ts`)**
   - Success: `ok({ ... })` -> `{ success: true, ... }`
   - Error: `fail("message", status)` -> `{ success: false, message }`
   - Always wrap handlers in `try { ... } catch (error) { return handleRouteError(error); }`.

5. **API Endpoints Reference**

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET/POST` | `/api/auth/[...all]` | Better Auth endpoints (sign-in, sign-up, session, bearer, etc.) |
| `GET/POST` | `/api/customers` | List (`?search=`) / create customer |
| `GET/PATCH/DELETE` | `/api/customers/[id]` | Read / update / delete customer |
| `GET/POST` | `/api/items` | List (`?category=&search=`) / create menu item |
| `GET/PATCH/DELETE` | `/api/items/[id]` | Read / update / delete menu item |
| `GET/POST` | `/api/tables` | List (`?status=&minCapacity=&maxCapacity=`) / create table |
| `GET/PATCH/DELETE` | `/api/tables/[id]` | Read / update status / delete table |
| `GET/POST` | `/api/orders` | List (`?status=&search=`) / place order & sync table state |
| `GET/PATCH/DELETE` | `/api/orders/[id]` | Read / update payment & status / delete order |
| `GET` | `/api/payments/providers` | List supported payment processors & configuration status |
| `POST` | `/api/payments/create-intent` | Create checkout intent/order on Stripe, PayPal, Razorpay, or PayU |
| `POST` | `/api/payments/webhook/[provider]` | Verify & normalize incoming provider webhook events |

---

## 6. Payment Processor Architecture

All non-cash payment processors live behind the `PaymentProvider` interface in `src/lib/payments/types.ts`:
- `stripe` — `src/lib/payments/providers/stripe.ts` (PaymentIntents + HMAC-SHA256 webhook check)
- `paypal` — `src/lib/payments/providers/paypal.ts` (Orders v2 API + OAuth token)
- `razorpay` — `src/lib/payments/providers/razorpay.ts` (Orders API + HMAC-SHA256 webhook check)
- `payu` — `src/lib/payments/providers/payu.ts` (SHA-512 checkout hash + reverse-hash verification)

**Rule:** Never import provider-specific SDKs or secrets directly inside React components. Always call `/api/payments/providers` or `/api/payments/create-intent`. Switch providers via `PAYMENT_PROVIDER` env var or per-request `provider` parameter.

---

## 7. Authentication (Better Auth)

- Server instance: `src/lib/auth.ts` (`mongodbAdapter`, `emailAndPassword`, `nextCookies()`, `bearer()`).
- Client instance: `src/lib/auth-client.ts` (`createAuthClient` from `better-auth/react`).
- Login UI: `src/app/login/page.tsx`.
- Configure `BETTER_AUTH_SECRET` (>= 32 chars) and `BETTER_AUTH_URL` in `.env.local` and Vercel Project Settings.
- For Electron desktop auth, add the Electron app origin to `ELECTRON_APP_ORIGIN` (automatically included in `trustedOrigins`) and authenticate requests using the `bearer()` token plugin.

---

## 8. Future Electron Desktop Client Plan

To keep the web app cleanly ready for an Electron desktop shell:
1. **Single Platform Bridge (`src/lib/platform/bridge.ts`)**: Never call `window.print()`, hardware serial APIs, or desktop IPC directly inside feature components. Always use `posPlatform`:
   - `posPlatform.isDesktop()` — detects `window.electronAPI`
   - `posPlatform.printReceipt(order)` — thermal printer IPC in Electron, `window.print()` fallback on web
   - `posPlatform.openCashDrawer()` — ESC/POS drawer kick IPC in Electron, no-op log on web
   - `posPlatform.saveOfflineOrders()` / `loadOfflineOrders()` — SQLite/JSON file store in Electron, `localStorage` fallback on web
2. **Offline-First Sync**: Orders placed while offline (`isOnline === false`) queue via `posPlatform` and sync to `POST /api/orders` with unique `orderNumber` values for idempotency.
3. **Authentication**: Electron clients use Better Auth's `bearer()` plugin with `Authorization: Bearer <token>` and `ELECTRON_APP_ORIGIN` trusted.
4. **Monorepo Evolution**: When ready, introduce `pnpm-workspace.yaml` with `apps/web` (this Next.js app) and `apps/desktop` (Electron wrapper pointing to the Vercel deployment URL or local Next standalone server).

---

## 9. Environment Variables

Copy `.env.example` to `.env.local`:

```env
# Database
MONGO_URI=mongodb://127.0.0.1:27017/restro-pos

# Better Auth
BETTER_AUTH_SECRET=replace-with-32-plus-char-random-secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
ELECTRON_APP_ORIGIN=app://restro-pos

# Payment Processors (stripe | paypal | razorpay | payu)
PAYMENT_PROVIDER=stripe

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
PAYPAL_MODE=sandbox

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

PAYU_MERCHANT_KEY=
PAYU_MERCHANT_SALT=
PAYU_MODE=test
```

---

## 10. Commands & Verification Checklist

Always use **`pnpm`**:

```bash
pnpm install      # Install dependencies (updates pnpm-lock.yaml)
pnpm dev          # Start Next.js dev server on http://localhost:3000
pnpm typecheck    # Run strict TypeScript type checking (tsc --noEmit)
pnpm lint         # Run oxlint across the repository
pnpm build        # Build production Next.js bundle (Vercel parity)
pnpm start        # Serve production build locally
```

Before finishing any change, verify:
1. `pnpm typecheck` exits `0`.
2. `pnpm lint` exits `0`.
3. `pnpm build` exits `0`.
4. No `npm`/`yarn`/`bun` lockfiles were introduced.
5. `ui-ux/` reference files remain untouched.
6. New API routes export `runtime = "nodejs"` and `await context.params`.
