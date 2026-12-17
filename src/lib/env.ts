/**
 * Typed, validated environment variables.
 *
 * Only what Phase 1 needs is required. Each integration (Stripe, R2, Resend,
 * Prodigi, ...) reads its variables through `requireEnv`, which throws a clear
 * error naming the missing variables the first time that integration is used.
 * Placeholder values from .env.example are treated as missing.
 */
import { z } from "zod";

/** Values copied from .env.example, e.g. "sk_test_..." or "<password>", count as unset. */
export function isPlaceholder(v: string): boolean {
  return v === "" || v.endsWith("...") || /<[^>]+>/.test(v);
}

const optional = z
  .string()
  .trim()
  .transform((v) => (isPlaceholder(v) ? undefined : v))
  .optional();

export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  /**
   * Optional so the storefront can be deployed as a showcase before the
   * database exists (it then serves src/config/catalog-data.ts and ordering
   * is switched off). See hasDatabase().
   */
  DATABASE_URL: optional.refine(
    (v) => v === undefined || /^postgres(ql)?:\/\//.test(v),
    "DATABASE_URL must be a postgres:// connection string",
  ),
  DIRECT_URL: optional,

  AUTH_SECRET: optional,

  R2_ACCOUNT_ID: optional,
  R2_ACCESS_KEY_ID: optional,
  R2_SECRET_ACCESS_KEY: optional,
  R2_PRIVATE_BUCKET: optional,
  R2_PUBLIC_BUCKET: optional,
  R2_PUBLIC_BASE_URL: optional,

  STRIPE_SECRET_KEY: optional,
  STRIPE_WEBHOOK_SECRET: optional,

  RESEND_API_KEY: optional,
  EMAIL_FROM: optional,
  OWNER_NOTIFICATION_EMAIL: optional,

  PRODIGI_API_KEY: optional,
  PRODIGI_ENV: z.enum(["sandbox", "live"]).default("sandbox"),
  PRODIGI_WEBHOOK_SECRET: optional,

  REPLICATE_API_TOKEN: optional,
  /** Image-to-image model used to create drafts from the pet photo. */
  REPLICATE_GENERATION_MODEL: z.string().default("black-forest-labs/flux-kontext-pro"),
  /** Upscaler used before the final resize to 300 DPI. */
  REPLICATE_UPSCALE_MODEL: z.string().default("recraft-ai/recraft-crisp-upscale"),
  FAL_KEY: optional,
  OPENAI_API_KEY: optional,

  NEXT_PUBLIC_GA_MEASUREMENT_ID: optional,

  /**
   * Exchange rate for the INR price list: rupees per US dollar. Prices are
   * converted with it and rounded up to end in 99 (see src/lib/currency.ts).
   * Update it when rates move; static pages pick it up on the next deploy.
   */
  INR_PER_USD: z.coerce.number().positive().max(1000).default(85),

  SENTRY_DSN: optional,
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Parse an env-like object. Exported separately so it can be unit tested. */
export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${issues}\nSee .env.example.`);
  }
  return result.data;
}

let cached: ServerEnv | undefined;

/** True when a database is configured (ordering, tracking and admin need one). */
export function hasDatabase(): boolean {
  return Boolean(serverEnv().DATABASE_URL);
}

/** Validated server environment, parsed once on first use. */
export function serverEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}

type OptionalKey = {
  [K in keyof ServerEnv]-?: undefined extends ServerEnv[K] ? K : never;
}[keyof ServerEnv];

/**
 * Return the given variables, guaranteed non-empty, or throw one error that
 * lists every missing variable. Use it inside integrations:
 *
 *   const { STRIPE_SECRET_KEY } = requireEnv("Stripe", ["STRIPE_SECRET_KEY"]);
 */
export function requireEnv<K extends OptionalKey>(
  feature: string,
  keys: readonly K[],
  env: ServerEnv = serverEnv(),
): { [P in K]: NonNullable<ServerEnv[P]> } {
  const missing = keys.filter((k) => !env[k]);
  if (missing.length > 0) {
    throw new Error(
      `${feature} is not configured. Set ${missing.join(", ")} in .env (see .env.example).`,
    );
  }
  return Object.fromEntries(keys.map((k) => [k, env[k]])) as {
    [P in K]: NonNullable<ServerEnv[P]>;
  };
}
