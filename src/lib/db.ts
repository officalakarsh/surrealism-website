/**
 * Prisma client singleton.
 *
 * Uses the node-postgres driver adapter (required by Prisma 7) with the pooled
 * Supabase connection string. In development the client is cached on
 * globalThis so hot reloads don't open a new pool each time.
 *
 * The client is created on first use, not at import, so pages that don't touch
 * the database still build and run when DATABASE_URL isn't set (showcase
 * mode). Using it without a database throws DatabaseNotConfiguredError.
 */
import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { serverEnv } from "@/lib/env";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("No database is configured. Set DATABASE_URL (see .env.example and README).");
    this.name = "DatabaseNotConfiguredError";
  }
}

function createPrismaClient() {
  const connectionString = serverEnv().DATABASE_URL;
  if (!connectionString) throw new DatabaseNotConfiguredError();
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getClient(): PrismaClient {
  if (!globalForPrisma.prisma) globalForPrisma.prisma = createPrismaClient();
  return globalForPrisma.prisma;
}

/** The Prisma client, connected lazily on first property access. */
export const db: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
