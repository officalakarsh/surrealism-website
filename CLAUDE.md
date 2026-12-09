@AGENTS.md

# Project notes

Full brief: docs/PROJECT_BRIEF.md. Setup and conventions: README.md.

## Working rules (from the owner)

- Ask before choosing anything the brief does not specify.
- Secrets only in `.env`; keep `.env.example` updated.
- Clean, typed, commented code with error handling.
- Commit after each build phase, after running the app and the tests.
  Then give a summary and steps to test.

## Decisions already made (Phase 1)

- Fonts: Cormorant Garamond (display) + Inter (body).
- Database: Supabase Postgres. Storage: Cloudflare R2.
- Admin auth: Auth.js email + password (bcryptjs hashes).
- Brand: placeholder "Somnia Pets", currency USD.
- Prisma 7 with `@prisma/adapter-pg`; the client is generated to `src/generated/prisma`.
  Import from `@/generated/prisma/client` (models) or `@/generated/prisma/enums`.

## Checks to run before committing

`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
