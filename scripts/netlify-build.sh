#!/usr/bin/env bash
# Netlify build (see netlify.toml).
#
# With a database configured, bring it up to date first:
#   prisma migrate deploy  - apply new migrations (uses DIRECT_URL)
#   prisma db seed         - re-runnable: creates the catalog only if missing and
#                            (re)sets the owner login from SEED_ADMIN_* variables
# Without DATABASE_URL the site builds in showcase mode (built-in catalog,
# ordering switched off), so it can go live before the database exists.
set -euo pipefail

if [ -n "${DATABASE_URL:-}" ]; then
  echo "Database configured: applying migrations and seed"
  npx prisma migrate deploy
  npx prisma db seed
else
  echo "No DATABASE_URL: building in showcase mode (ordering switched off)"
fi

npm run build
