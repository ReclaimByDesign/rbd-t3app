import { expect, test } from "@playwright/test";

/**
 * [spine] Smoke: every module's public surface renders without a database or
 * Supabase configured. One test per module — delete the test with the module.
 */

test("landing renders", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /ship the whole site/i }),
  ).toBeVisible();
});

test("pricing renders [module: saas]", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.getByRole("heading", { name: "Pricing" })).toBeVisible();
});

test("docs render [module: docs]", async ({ page }) => {
  await page.goto("/docs");
  await expect(page.getByRole("heading", { name: /welcome/i })).toBeVisible();
});

test("shop renders without a database [module: shop]", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "Shop" })).toBeVisible();
});

test("careers render without a database [module: careers]", async ({
  page,
}) => {
  await page.goto("/careers");
  await expect(page.getByRole("heading", { name: "Careers" })).toBeVisible();
});

test("live page renders unconfigured [module: live]", async ({ page }) => {
  await page.goto("/live");
  await expect(
    page.getByRole("heading", { name: /live service/i }),
  ).toBeVisible();
  await expect(page.getByText(/live module not configured/i)).toBeVisible();
});

test("debug page is gated off in production [spine]", async ({ page }) => {
  // Smoke runs against a production build without DEBUG_PAGE=1 → must 404.
  const response = await page.goto("/debug");
  expect(response?.status()).toBe(404);
});

test("login page renders [spine]", async ({ page }) => {
  await page.goto("/login");
  // CardTitle renders a div, not a heading — match by text.
  await expect(page.getByText(/welcome back/i)).toBeVisible();
});

test("dashboard degrades gracefully unconfigured [module: saas]", async ({
  page,
}) => {
  await page.goto("/dashboard");
  // Without Supabase env: explanatory card. With Supabase: redirect to /login.
  await expect(
    page
      .getByText(/supabase not configured/i)
      .or(page.getByText(/welcome back/i)),
  ).toBeVisible();
});
