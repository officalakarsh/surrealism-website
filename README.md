# Somnia Pets: Surreal Pet Art Commission Store

> "Somnia Pets" is a placeholder brand. Change it in `src/config/site.ts`.

A premium, dark, surreal-themed store where customers commission AI-assisted
surreal portraits of their pets. The owner creates the artwork, the customer
approves a watermarked preview, and a print-on-demand partner (Prodigi) prints,
frames and ships it. No inventory is held.

The full product brief is in [docs/PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md).

## Stack

| Concern         | Choice                                                          |
| --------------- | --------------------------------------------------------------- |
| Framework       | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| Styling         | Tailwind CSS v4, design tokens in `src/styles/tokens.css`       |
| Fonts           | Cormorant Garamond (display) and Inter (body) via `next/font`   |
| Database        | Supabase Postgres, Prisma 7 (`@prisma/adapter-pg`)              |
| Storage         | Cloudflare R2 (private and public buckets, signed URLs)         |
| Payments        | Stripe Checkout and webhooks                                    |
| Email           | Resend                                                          |
| Admin auth      | Auth.js, email and password (bcrypt)                            |
| Fulfillment     | Prodigi (sandbox first), behind a provider interface            |
| Tests           | Vitest                                                          |
| Hosting/monitor | Vercel and Sentry                                               |

## Getting started

Requirements: Node 20.19 or newer (developed on Node 24) and npm.

```bash
npm install                 # also runs `prisma generate`
cp .env.example .env        # then fill in DATABASE_URL and DIRECT_URL at least
npm run db:deploy           # apply migrations to your Supabase database
npm run db:seed             # owner account, 6 styles, placeholder products
npm run dev                 # http://localhost:3000
```

### Supabase connection strings

In the Supabase dashboard, open **Project Settings → Database → Connection string**:

- `DATABASE_URL`: **Transaction pooler** (port `6543`) with `?pgbouncer=true` appended. The app uses this at runtime.
- `DIRECT_URL`: **Session pooler or direct connection** (port `5432`). The Prisma CLI uses this for migrations and seeding.

### No Supabase yet? Use a local database

```bash
npx prisma dev --detach --name somnia   # prints a postgres:// URL
# put that URL in DATABASE_URL and DIRECT_URL in .env, then:
npm run db:migrate
npm run db:seed
```

## Scripts

| Script               | What it does                                     |
| -------------------- | ------------------------------------------------ |
| `npm run dev`        | Dev server                                       |
| `npm run build`      | Production build                                 |
| `npm test`           | Unit tests (Vitest)                              |
| `npm run typecheck`  | Generate Next route types, then `tsc --noEmit`   |
| `npm run lint`       | ESLint                                           |
| `npm run format`     | Prettier (sorts Tailwind classes)                |
| `npm run db:migrate` | Create and apply a migration in development      |
| `npm run db:deploy`  | Apply pending migrations (production / CI)       |
| `npm run db:seed`    | Seed admin, styles and products (safe to re-run) |
| `npm run db:studio`  | Prisma Studio                                    |

## Project structure

```
prisma/
  schema.prisma        data model (orders, artworks, products, ...)
  migrations/          SQL migrations
  seed.ts              seed data
src/
  app/                 routes (App Router)
    styleguide/        internal design-system reference (noindex)
  components/
    ui/                Button, Container, SectionHeading, Frame
    effects/           GrainOverlay (more dreamlike effects in Phase 2)
  config/site.ts       brand name, currency, business rules
  lib/
    db.ts              Prisma client (server only)
    env.ts             validated environment and requireEnv()
    pricing.ts         price = printer cost + creative fee, coupons, margin
    order-status.ts    order state machine and revision allowance
    money.ts           currency formatting
  styles/
    tokens.css         design tokens (source of truth for styling)
    tokens.ts          JS mirror of the tokens for motion and canvas code
  generated/prisma/    generated Prisma client (gitignored)
```

## Key conventions

- **Money** is always integer minor units (cents) plus a currency code.
- **Files** are stored as bucket keys, never as public URLs. Customer photos,
  drafts and print files live in the private R2 bucket and are served only
  through short-lived signed URLs.
- **Order status** changes must go through `assertTransition()` in
  `src/lib/order-status.ts`.
- **Secrets** live only in `.env`. Every new variable is added to
  `.env.example` too.
- **Design tokens**: add or change colours in `tokens.css` _and_ `tokens.ts`.
  `tokens.test.ts` fails if the two drift apart.
- **Reduced motion**: CSS animations are disabled globally under
  `prefers-reduced-motion`. JS animations must check `useReducedMotion()`.

## Build phases

1. **Setup** ✅ scaffold, tokens, Prisma schema, env, README
2. Public site: home, gallery, styles, static pages, animations
3. Order wizard: uploads, product selection, pricing, Stripe, emails
4. Admin: auth, order pipeline, artwork upload, preview and revision emails
5. Fulfillment: Prodigi sandbox, tracking webhook, SKU mapping
6. Optional AI generation: prompt templates, image API, upscaling
7. Polish: SEO, analytics, legal pages, Sentry, tests, Vercel deployment

## Known placeholders

- Brand name `Somnia Pets` and order prefix `SOM` (`src/config/site.ts`).
- Seeded products use `PLACEHOLDER-*` SKUs and made-up costs. Phase 5
  replaces them with real Prodigi sandbox SKUs and quotes.
- Paid revision fee (`$15`) and creation time (2-4 days) in `businessRules`.

## Payments, currencies and the mobile app

- **Payment methods.** Stripe Checkout shows every method enabled in the Stripe
  Dashboard (Settings → Payment methods). Turn on Apple Pay and Google Pay
  there; no code or domain verification is needed because Stripe hosts the page.
- **Currencies (USD + INR).** `src/proxy.ts` reads the visitor's country from the
  host's geo header (Vercel `x-vercel-ip-country`), so India sees ₹ and everyone
  else $. There is no manual switch. At checkout the currency follows the
  shipping country. INR prices are USD prices × `INR_PER_USD` (in `.env`),
  rounded up to end in 99; each order stores the rate it used. Locally, add
  `?country=IN` to any URL to see the Indian prices.
- **Mobile app (PWA).** `src/app/manifest.ts`, icons in `public/icons` (regenerate
  with `node scripts/generate-icons.mjs`), service worker `public/sw.js`
  (production only) with an offline page. Customers install it from
  `/app` (Android: Install button; iPhone: Share → Add to Home Screen).
  Installing needs HTTPS, so test it on the deployed site.

## Deploying to Netlify

**No settings needed to go live:** without `DATABASE_URL` the site deploys in
*showcase mode*: the built-in catalog (`src/config/catalog-data.ts`) is shown
and ordering displays "Opening very soon". Add the database to switch ordering
on; `scripts/netlify-build.sh` then runs the migrations and the (re-runnable)
seed on every deploy before building.

1. **Database (Supabase).** Create a project at supabase.com → Connect. Copy:
   - `DATABASE_URL`: the **Transaction pooler** string (port 6543), add
     `?pgbouncer=true`.
   - `DIRECT_URL`: the **Session pooler** string (port 5432). Don't use the
     "Direct connection" string: it is IPv6-only and Netlify's build can't reach it.
2. **Netlify → Site configuration → Environment variables.** Add at least:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | from step 1 |
   | `DIRECT_URL` | from step 1 |
   | `AUTH_SECRET` | a long random string (`npx auth secret` prints one) |
   | `NEXT_PUBLIC_SITE_URL` | your site address, e.g. `https://your-site.netlify.app` |
   | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | your admin login (12+ characters) |
   | `INR_PER_USD` | e.g. `85` |

   With only these, the site and gallery work. Ordering also needs
   `R2_*` (photo storage), `STRIPE_*` (payment), `RESEND_API_KEY` + `EMAIL_FROM`
   (emails) and `PRODIGI_API_KEY` (printing), as listed in `.env.example`.
   The local stand-ins (disk storage, test checkout, emails to files, mock
   printer) only run in development.
3. **Deploy** (Deploys → Trigger deploy → Clear cache and deploy site).

The visitor's country comes from Netlify's `x-country` header, so India sees ₹.
