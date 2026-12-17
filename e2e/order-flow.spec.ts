/**
 * Full customer journey in development mode (local storage, dev checkout):
 * wizard -> upload -> pay -> order page. Requires the dev server with the
 * local database and no STRIPE_SECRET_KEY (so the dev checkout is used).
 */
import { expect, test } from "@playwright/test";
import sharp from "sharp";

async function petPhoto(): Promise<Buffer> {
  // A real 1200x1500 JPEG (gradient).
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500"><defs><linearGradient id="g"><stop offset="0" stop-color="#c9a27a"/><stop offset="1" stop-color="#5b4636"/></linearGradient></defs><rect width="1200" height="1500" fill="url(#g)"/><circle cx="600" cy="600" r="300" fill="#3a2a20"/></svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toBuffer();
}

test("customer can commission a portrait and pay", async ({ page }) => {
  await page.goto("/order?style=cosmic");

  // Step 1: pet
  await page.getByText("Cat", { exact: true }).click();
  await page.getByLabel("Their name").fill("Pixel");
  await page.getByRole("button", { name: "Continue →" }).click();

  // Step 2: photos
  await expect(page.getByRole("heading", { name: "Photos of Pixel" })).toBeVisible();
  await page.getByLabel("Choose photos").setInputFiles({ name: "pixel.jpg", mimeType: "image/jpeg", buffer: await petPhoto() });
  await expect(page.getByText("✓ Ready")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Continue →" }).click();

  // Step 3: style (pre-selected from the URL)
  await expect(page.getByRole("heading", { name: "Choose their dream-world" })).toBeVisible();
  await page.getByLabel("Notes for the artist (optional)").fill("Very fluffy, green eyes.");
  await page.getByRole("button", { name: "Continue →" }).click();

  // Step 4: product
  await page.getByText("12 x 16 in", { exact: true }).click();
  await page.getByText("Natural oak").click();
  await page.getByRole("button", { name: "Continue →" }).click();

  // Step 5: details
  await page.getByLabel("Your name").fill("Test Customer");
  await page.getByLabel("Email").fill("e2e@example.com");
  await page.getByLabel("Address line 1").fill("1 Dream Street");
  await page.getByLabel("City").fill("Portland");
  await page.getByLabel("State / county").fill("OR");
  await page.getByLabel("Postal code").fill("97201");
  await page.getByText(/I understand this is a custom-made item/).click();

  const pay = page.getByRole("button", { name: /Pay \$/ });
  await expect(pay).toBeEnabled({ timeout: 20_000 });
  await pay.click();

  // Dev checkout
  await expect(page.getByRole("heading", { name: "Test payment" })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Simulate successful payment" }).click();

  // Order page
  await expect(page.getByRole("heading", { name: "Pixel's portrait" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Payment received.")).toBeVisible();
  await expect(page.getByText(/^Order SOM-/).first()).toBeVisible();
});

test("upload accepts small photos and rejects non-images", async ({ page }) => {
  await page.goto("/order");
  await page.getByText("Dog", { exact: true }).click();
  await page.getByLabel("Their name").fill("Tiny");
  await page.getByRole("button", { name: "Continue →" }).click();

  // No minimum resolution: a small 400x300 photo is accepted.
  const small = await sharp({ create: { width: 400, height: 300, channels: 3, background: "#888" } }).jpeg().toBuffer();
  await page.getByLabel("Choose photos").setInputFiles({ name: "small.jpg", mimeType: "image/jpeg", buffer: small });
  await expect(page.getByText("✓ Ready")).toBeVisible({ timeout: 30_000 });

  // A text file is still refused.
  await page.getByLabel("Choose photos").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
  await expect(page.getByText(/doesn.t look like a photo/)).toBeVisible();
});
