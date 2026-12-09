# PROJECT: Surreal Pet Art Commission Store

## Goal

Build a premium, dark, surreal-themed e-commerce website where customers commission surreal AI-generated art of their pets (dogs, cats, etc.). The owner creates the artwork with AI, the customer approves a preview, and a print-on-demand partner prints, frames and ships it directly to the customer. No inventory is held.

## Tech stack

- Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion (optional: GSAP / Three.js for dreamlike effects)
- Postgres (Supabase or Neon) with Prisma
- Cloudflare R2 or AWS S3 for storage (customer photos, drafts, final 300 DPI print files)
- Stripe Checkout + webhooks
- Resend for transactional email
- Auth: admin login for the owner only; customers use a magic-link order page (no account)
- Fulfillment: Prodigi Print API (use sandbox first). Keep the provider behind an interface so Gelato or Printful can be swapped in.
- Deploy: Vercel. Error monitoring: Sentry.

## Design system (premium surreal)

- Palette: midnight/ink black background, gold accent, iridescent violet and teal accents, warm off-white text
- Fonts: elegant serif for headings (Cormorant Garamond or Playfair Display), clean sans for body (Inter or Manrope)
- Motion: slow parallax, floating artworks, cursor-reactive glow, morphing/melting image transitions, subtle film-grain overlay, smooth scrolling
- Components: before/after slider (pet photo to artwork), framed-art wall mockup, gallery masonry grid
- Mobile-first, accessible (contrast, reduced-motion support), WebP/AVIF images, Lighthouse > 90
- Create reusable components and a design tokens file first.

## Pages

1. Home: full-screen looping surreal hero with one CTA ("Commission your pet"), how it works, featured gallery, testimonials, FAQ
2. Gallery: filter by pet type and style
3. Styles: Dreamscape, Cosmic, Melting Clocks, Royal Surreal, Underwater, Floral Fantasy (editable from admin)
4. Order wizard
5. Pricing, frame and size guide
6. Order tracking (magic link)
7. About, Contact, Shipping and Returns, Privacy, Terms
8. Admin dashboard (protected)

## Customer order flow

1. Pet type and name
2. Upload 1-5 photos (drag-and-drop, with tips on lighting and a visible face)
3. Choose style and add notes
4. Choose product (framed print or canvas), size and frame colour, with live mockup and price
5. Shipping address, then pay via Stripe Checkout
6. Confirmation email with magic-link order page
7. Preview email with a WATERMARKED draft; customer approves or requests a revision (limit 2 free)
8. After approval, the order is sent to print. Customer gets tracking emails.

## Admin dashboard

- Order queue with statuses: PAID -> IN_CREATION -> PREVIEW_SENT -> REVISION -> APPROVED -> PRINTING -> SHIPPED -> DELIVERED
- View customer photos and notes
- Upload AI drafts and the final high-res file (manual upload is the primary path)
- Optional AI generation module (Replicate / fal.ai / OpenAI image API) with prompt templates per style, plus an upscaling step to 300 DPI at the chosen print size
- Automatically generate a watermarked preview from the draft
- "Send to printer" button: creates the Prodigi order (file URL, product SKU, address), stores the provider order ID, and updates status via webhook (/api/webhooks/prodigi) with tracking
- Manage products, SKU mapping (size, frame, provider SKU, cost, price), coupons, gallery items and styles
- Revenue, cost and margin overview

## Database models (Prisma)

Admin, Customer, Order, OrderPhoto, Artwork (draft/final versions), Style, Product (size, frame, provider SKU, cost, price), Payment, Shipment, Revision, Coupon, Review

## Business rules

- Prices = printer cost + creative fee; fetch a live quote from the provider before checkout when possible
- Watermarked previews until approval
- 2 free revisions, then paid
- Show estimated production time plus shipping time
- Custom items are non-returnable, but a reprint is offered if damaged
- Checkbox for permission to show the artwork in the public gallery
- Validate uploads (type, size, min resolution)
- Never expose originals or print files publicly; use signed URLs

## Build phases (commit after each one, and run the app and tests before moving on)

1. Setup: scaffold project, Tailwind and design tokens, Prisma schema, env example, README
2. Public site: home, gallery, styles, static pages, animations
3. Order wizard: uploads, product selection, pricing, Stripe Checkout, webhooks, emails
4. Admin: auth, order pipeline, artwork upload, preview and revision emails
5. Fulfillment: Prodigi integration (sandbox), webhook for tracking, SKU mapping
6. Optional AI generation: prompt templates, image API, upscaling
7. Polish: SEO, analytics, legal pages, Sentry, tests, Vercel deployment

## Rules for Claude Code

- Ask me before choosing anything not specified here.
- Put secrets in .env only and keep .env.example updated.
- Write clean, typed, commented code with error handling.
- After each phase, give a summary and the steps to test it.
