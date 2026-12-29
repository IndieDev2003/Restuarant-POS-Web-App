# Restro POS

A scalable, full-stack Restaurant Table Booking & Point of Sale (POS) web application built with a single unified **Next.js App Router** codebase, **shadcn/ui** components inspired by the reference designs in [`ui-ux/`](./ui-ux), **Better Auth**, **MongoDB**, **pluggable payment processors** (Stripe, PayPal, Razorpay, PayU), and **oxlint**. Architected for **Vercel** hosting and a future **Electron desktop client**.

See [`AGENTS.md`](./AGENTS.md) for the complete architecture handbook and engineering conventions.

## Tech Stack

- **Package Manager:** `pnpm`
- **Framework:** Next.js 16 (App Router, React 19, TypeScript strict)
- **UI System:** shadcn/ui (Radix UI, Tailwind CSS v4, Lucide icons)
- **Authentication:** Better Auth (MongoDB adapter, cookies for web, Bearer tokens for future Electron client)
- **Database:** MongoDB (Mongoose for POS models + native driver for Better Auth)
- **Payment Processors:** Stripe, PayPal, Razorpay, PayU (`src/lib/payments/`) + Cash tender
- **Linting:** oxlint (`.oxlintrc.json`)
- **Hosting:** Vercel (`vercel.json`)

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment variables
cp .env.example .env.local
# Set MONGO_URI, BETTER_AUTH_SECRET, and your chosen PAYMENT_PROVIDER credentials

# 3. Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
pnpm dev        # Start Next.js dev server
pnpm typecheck  # TypeScript type checking (tsc --noEmit)
pnpm lint       # Lint codebase with oxlint
pnpm build      # Production build (Vercel parity)
pnpm start      # Serve production build
```

## Pages

- `/` — Menu catalog, category tabs, search, cart & checkout panel
- `/customer` — Customer spotlight, recent directory, add new customer form
- `/table` — Floor table grid, occupancy filter, guest count modal, contextual CTAs
- `/orders` — Order history receipt preview, held orders, offline order sync queue
- `/payments` — Cash keypad & multi-provider checkout (Stripe, PayPal, Razorpay, PayU)
- `/cashier` — Cash drawer summary, today's sales KPIs, historical sales table
- `/reports` — Day/Week/Month KPI cards and trend charts
- `/settings` — Account settings & POS/payment/desktop bridge preferences
- `/login` — Better Auth sign-in / sign-up screen

## API Routes

All backend endpoints live under `src/app/api/`:

- `GET /api/health`
- `GET/POST /api/auth/[...all]` (Better Auth)
- `GET/POST /api/customers` & `GET/PATCH/DELETE /api/customers/[id]`
- `GET/POST /api/items` & `GET/PATCH/DELETE /api/items/[id]`
- `GET/POST /api/tables` & `GET/PATCH/DELETE /api/tables/[id]`
- `GET/POST /api/orders` & `GET/PATCH/DELETE /api/orders/[id]`
- `GET /api/payments/providers`
- `POST /api/payments/create-intent`
- `POST /api/payments/webhook/[provider]`
