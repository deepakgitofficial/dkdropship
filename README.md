# Dropship Platform — Phase 1 Scaffold

Production-ready Next.js (App Router) foundation for a multi-supplier
dropshipping e-commerce platform.

## What's in this scaffold

- Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind CSS
- ESLint + Prettier (with `prettier-plugin-tailwindcss`)
- Feature-based folder structure (`features/`, `services/`, `lib/`, `models/`)
- Auth.js (NextAuth v5) wired for Credentials + Google, JWT sessions, role field
- MongoDB/Mongoose connection helper with serverless-safe connection caching
- Cloudinary upload/delete helper
- Razorpay order creation + payment/webhook signature verification
- Resend transactional email helper
- Structured JSON logger
- In-memory rate limiter (interface ready to swap for Upstash Redis)
- `proxy.ts` (Next.js 16's replacement for `middleware.ts`) protecting
  `/admin`, `/account`, `/checkout`, `/orders`
- `.env.example` documenting every required credential
- `/api/health` route to confirm DB connectivity

See **SETUP_GUIDE.md** for step-by-step instructions on creating each
account (MongoDB Atlas, Cloudinary, Razorpay, Resend, Google OAuth) and
wiring the resulting keys into `.env.local`.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in real values, see SETUP_GUIDE.md
npm run dev
```

Visit `http://localhost:3000` and `http://localhost:3000/api/health`.

## Folder structure

```
src/
  app/            Routes (App Router) — (store), (auth), (admin) groups + api/
  components/     ui/, layout/, shared/ — reusable, presentation-only
  features/       Feature-sliced modules: products, cart, orders, auth, admin
  lib/            Third-party integrations: db, auth, cloudinary, razorpay, email, logger, rate-limit
  models/         Mongoose schemas
  services/       Business logic: supplier sync, pricing engine, order processing
  hooks/          Shared React hooks
  utils/          Generic helpers (e.g. API response shaping)
  types/          Shared TypeScript types
  constants/      App-wide constants (roles, order status, etc.)
  proxy.ts        Route protection (Next.js 16 proxy convention)
```

## Next steps (per the project spec)

This scaffold completes **Phase 1 (Initialize Project)**. Phase 2 onward
(Authentication UI, Database Design for all collections, Admin Dashboard,
Supplier Module, Product System, Pricing Engine, Cart, Checkout, Payment
Integration, Order Processing, Customer Dashboard, Email System, SEO,
Performance, Security, Analytics) should be built incrementally on top of
this foundation, one phase at a time.
