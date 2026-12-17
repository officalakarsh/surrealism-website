import { describe, expect, it } from "vitest";
import { parseServerEnv, requireEnv } from "./env";

const base = { DATABASE_URL: "postgresql://u:p@localhost:5432/db" };

describe("parseServerEnv", () => {
  it("accepts the minimal Phase 1 configuration and applies defaults", () => {
    const env = parseServerEnv(base);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
    expect(env.PRODIGI_ENV).toBe("sandbox");
  });

  it("allows a missing DATABASE_URL (showcase mode) but rejects an invalid one", () => {
    expect(parseServerEnv({}).DATABASE_URL).toBeUndefined();
    expect(parseServerEnv({ DATABASE_URL: "" }).DATABASE_URL).toBeUndefined();
    expect(() => parseServerEnv({ DATABASE_URL: "mysql://x" })).toThrow(/postgres/);
  });

  it("treats .env.example placeholder values as unset", () => {
    const env = parseServerEnv({ ...base, STRIPE_SECRET_KEY: "sk_test_...", R2_ACCOUNT_ID: "<account-id>" });
    expect(env.STRIPE_SECRET_KEY).toBeUndefined();
    expect(env.R2_ACCOUNT_ID).toBeUndefined();
  });

  it("treats empty strings as unset", () => {
    expect(parseServerEnv({ ...base, STRIPE_SECRET_KEY: "" }).STRIPE_SECRET_KEY).toBeUndefined();
  });
});

describe("requireEnv", () => {
  it("returns present values", () => {
    const env = parseServerEnv({ ...base, STRIPE_SECRET_KEY: "sk_test_1" });
    expect(requireEnv("Stripe", ["STRIPE_SECRET_KEY"], env)).toEqual({
      STRIPE_SECRET_KEY: "sk_test_1",
    });
  });

  it("lists every missing variable", () => {
    const env = parseServerEnv(base);
    expect(() => requireEnv("Stripe", ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"], env)).toThrow(
      "Stripe is not configured. Set STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET",
    );
  });
});
