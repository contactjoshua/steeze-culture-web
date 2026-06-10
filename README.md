# Steez Culture

> A full-stack streetwear e-commerce platform built for the Indian market — browse drops, pick your size, and check out in seconds.

---

## Overview

Steez Culture is a production-ready clothing store with a complete shopping experience: filtered product discovery, size-aware inventory, persistent cart, multi-step checkout with Indian address support, and a protected admin panel for managing the catalogue. The stack is entirely type-safe, edge-deployable, and backed by a managed Postgres database with Row Level Security enforced at every layer.

---

## Features

| Area | Details |
|---|---|
| **Product Catalogue** | Filter by category, max price, and in-stock availability |
| **Product Categories** | T-Shirts · Shirts · Jackets · Lowers · Sportswear · Accessories |
| **Size Variants** | Per-SKU size/stock tracking (S–XXL, waist sizes, shoe sizes) |
| **Shopping Cart** | Persistent cart with coupon code support and live totals |
| **Checkout Flow** | Two-step checkout — delivery address (all Indian states) → payment |
| **Authentication** | Sign up, log in, forgot password, reset password via Supabase Auth |
| **Protected Routes** | Auth-gated account, checkout, and admin pages |
| **Admin Panel** | Full product CRUD — create, edit, delete, toggle active/featured/new flags, upload images |
| **SEO** | Per-route `<title>` and `<meta description>` via TanStack Start's `head()` API |
| **Deployment** | Edge-ready via Cloudflare Workers |

---

## Tech Stack

### Frontend
- **React 19** — UI library
- **TypeScript** — end-to-end type safety
- **TanStack Router** — file-based routing with type-safe params and search
- **TanStack Query** — server state, caching, and mutations
- **Tailwind CSS v4** — utility-first styling
- **shadcn/ui** (Radix UI) — accessible, unstyled component primitives
- **Lucide React** — icon set
- **React Hook Form** + **Zod** — form validation

### Backend / Infrastructure
- **TanStack Start** — SSR meta-framework built on Vite
- **Supabase** — PostgreSQL database, Auth, Storage, and server-side admin client
- **Cloudflare Workers** — edge runtime (via `@cloudflare/vite-plugin` + Wrangler)
- **Vite** — build tooling

### Package Manager
- **Bun**

---

## Project Structure

```
src/
├── routes/                   # File-based routes (TanStack Router)
│   ├── index.tsx             # Home / landing page
│   ├── shop.tsx              # Product listing with filters
│   ├── product.$id.tsx       # Dynamic product detail page
│   ├── cart.tsx              # Shopping cart
│   ├── about.tsx             # Brand story
│   ├── shipping.tsx          # Shipping & returns policy
│   ├── login.tsx             # Authentication
│   ├── forgot-password.tsx
│   ├── reset-password.tsx
│   └── _authenticated/       # Auth-gated routes
│       ├── account.tsx       # User account & order history
│       ├── checkout-address.tsx
│       ├── checkout-payment.tsx
│       └── admin.tsx         # Admin product management
├── components/
│   ├── site/                 # App-specific components (Header, Footer, ProductCard)
│   └── ui/                   # shadcn/ui component library
├── lib/                      # Shared utilities and hooks
│   ├── auth.tsx              # Auth context and useAuth hook
│   ├── cart.tsx              # Cart context, formatting helpers
│   ├── products.ts           # Product types, categories, seed data
│   ├── use-products.ts       # React Query hook for product fetching
│   └── use-admin.ts          # Admin role guard hook
├── integrations/
│   └── supabase/             # Supabase client (browser + server-side admin)
└── assets/                   # Static images
supabase/
├── config.toml               # Local Supabase project config
└── migrations/               # Versioned SQL migrations
```

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) ≥ 1.x
- [Supabase CLI](https://supabase.com/docs/guides/cli) (for local development)
- A [Supabase](https://supabase.com) project

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/steez-culture.git
cd steez-culture
bun install
```

### 2. Configure environment variables

Create a `.env` file at the project root:

```env
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

> **Never commit `.env` to version control.** The service role key bypasses Row Level Security and must remain server-side only.

### 3. Run database migrations

```bash
supabase db push
```

Or apply migrations manually from `supabase/migrations/`.

### 4. Start the development server

```bash
bun run dev
```

The app will be available at `http://localhost:3000`.

---

## Scripts

| Command | Description |
|---|---|
| `bun run dev` | Start local dev server with HMR |
| `bun run build` | Production build |
| `bun run build:dev` | Development build (with source maps) |
| `bun run preview` | Preview the production build locally |
| `bun run lint` | Run ESLint |
| `bun run format` | Format code with Prettier |

---

## Deployment

The project is configured for **Cloudflare Workers** via `wrangler.jsonc`.

```bash
# Deploy to Cloudflare
bunx wrangler deploy
```

Set the environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) in your Cloudflare Workers dashboard under **Settings → Variables and Secrets** before deploying.

---

## Database

Supabase manages the PostgreSQL database with:

- **Row Level Security (RLS)** enforced on all tables — users can only access their own data
- **Server-side admin client** using the service role key — used exclusively in server functions for trusted operations (e.g., the admin panel)
- **Migrations** tracked under `supabase/migrations/` for repeatable, version-controlled schema changes

---

## Admin Panel

Accessible at `/admin` for authenticated users with the admin role.

Capabilities:
- Add, edit, and delete products
- Toggle product visibility (`is_active`), featured status (`is_featured`), and new-arrival flag (`is_new`)
- Upload product images
- Manage size variants and per-size stock levels

---

## Security Notes

- All authenticated routes are protected server-side via `_authenticated` layout with Supabase Auth middleware
- The Supabase service role key is only instantiated in server-side code (`client.server.ts`) and is never bundled into the client
- Form inputs are validated with React Hook Form and Zod before any database interaction

---

## License

This project was built as a client deliverable. All rights reserved.
