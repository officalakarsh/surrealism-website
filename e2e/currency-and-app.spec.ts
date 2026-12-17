/**
 * Location-based currency (INR for India, checkout follows the shipping country) and installable
 * app basics (manifest, icons, offline page). Needs the dev server.
 */
import { expect, test } from "@playwright/test";

test("visitors in India see rupees, with no manual switch", async ({ browser }) => {
  // Simulate the hosting platform's geo header for a visitor in India.
  const context = await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": "IN" } });
  const page = await context.newPage();
  await page.goto("/pricing");
  await expect(page.locator("tbody td:last-child").first()).toHaveText(/^₹[\d,]+99$/, { useInnerText: true });
  await expect(page.getByRole("group", { name: "Currency" })).toHaveCount(0);
  await context.close();
});

test("visitors elsewhere see dollars", async ({ browser }) => {
  const context = await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": "US" } });
  const page = await context.newPage();
  await page.goto("/pricing");
  await expect(page.locator("tbody td:last-child").first()).toHaveText(/^\$\d+$/, { useInnerText: true });
  await context.close();
});

test("checkout currency follows the shipping country", async ({ browser }) => {
  const context = await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": "IN" } });
  const page = await context.newPage();
  await page.goto("/order?style=underwater");
  await page.getByText("Dog", { exact: true }).click();
  await page.getByLabel("Their name").fill("Raja");
  await page.getByRole("button", { name: "Continue →" }).click();

  const tiny = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "base64",
  );
  await page.getByLabel("Choose photos").setInputFiles({ name: "raja.png", mimeType: "image/png", buffer: tiny });
  await expect(page.getByText("✓ Ready")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Continue →" }).click();
  await page.getByRole("button", { name: "Continue →" }).click();

  // Product step: rupees, because the visitor is in India.
  await expect(page.getByText(/^₹[\d,]+99$/).first()).toBeVisible();
  await page.getByRole("button", { name: "Continue →" }).click();

  // Shipping country is pre-selected from the visitor's location.
  await expect(page.getByLabel("Country")).toHaveValue("IN");
  await page.getByLabel("Your name").fill("Asha Test");
  await page.getByLabel("Email").fill("e2e-inr@example.com");
  await page.getByLabel("Address line 1").fill("12 MG Road");
  await page.getByLabel("City").fill("Bengaluru");
  await page.getByLabel("State / county").fill("KA");
  await page.getByLabel("Postal code").fill("560001");
  await page.getByText(/I understand this is a custom-made item/).click();
  await expect(page.getByRole("button", { name: /Pay ₹/ })).toBeEnabled({ timeout: 20_000 });

  // A gift shipped to the US is paid in dollars...
  await page.getByLabel("Country").selectOption("US");
  await expect(page.getByRole("button", { name: /Pay \$/ })).toBeEnabled({ timeout: 20_000 });
  // ...and back to India for rupees.
  await page.getByLabel("Country").selectOption("IN");
  const pay = page.getByRole("button", { name: /Pay ₹/ });
  await expect(pay).toBeEnabled({ timeout: 20_000 });
  await expect(page.getByText("Apple Pay").first()).toBeVisible();
  await pay.click();

  await expect(page.getByRole("heading", { name: "Test payment" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/₹[\d,]+/).first()).toBeVisible();
  await page.getByRole("button", { name: "Simulate successful payment" }).click();
  await expect(page.getByRole("heading", { name: "Raja's portrait" })).toBeVisible({ timeout: 30_000 });
  await context.close();
});

test("the store is installable as an app", async ({ page, request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
    expect.arrayContaining(["192x192", "512x512"]),
  );
  for (const icon of manifest.icons as { src: string }[]) {
    expect((await request.get(icon.src)).status()).toBe(200);
  }
  expect((await request.get("/sw.js")).headers()["cache-control"]).toContain("no-cache");

  await page.goto("/app");
  await expect(page.getByRole("heading", { name: "iPhone & iPad" })).toBeVisible();
  await page.goto("/offline");
  await expect(page.getByRole("heading", { name: /Lost somewhere between dreams/ })).toBeVisible();
});
