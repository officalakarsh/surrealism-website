/**
 * Prisma CLI configuration (Prisma 7).
 *
 * The CLI (migrate, studio, db seed) uses DIRECT_URL: Supabase's direct
 * connection on port 5432. Migrations cannot run through the transaction
 * pooler. The running app uses the pooled DATABASE_URL instead (see src/lib/db.ts).
 */
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Fall back to DATABASE_URL so `prisma generate` works on CI without DIRECT_URL.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
