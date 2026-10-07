import { expect, test } from "@playwright/test";

test("homepage loads SQLite catalog and opens the new arrivals collection", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Discover Products You'll Love" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Essential Hoodie" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Up To 20% Off" })).toBeVisible();

  await page.getByRole("link", { name: "Shop Now", exact: true }).click();
  await expect(page).toHaveURL(/\/search\?collection=new-arrivals/);
  await expect(page.getByText("6 products found")).toBeVisible();
});

test("search form returns matching products and opens a database-backed detail page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open search" }).click();
  await page.getByRole("searchbox", { name: "Search products" }).fill("headphone");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page).toHaveURL(/\/search\?q=headphone/);
  await expect(page.getByText("2 products found")).toBeVisible();
  await expect(page.getByRole("link", { name: /Sony WH-1000XM5/ })).toBeVisible();
  await page.getByRole("link", { name: /Wireless Headphone/ }).click();
  await expect(page).toHaveURL(/\/products\/wireless-headphone/);
  await expect(page.getByRole("heading", { name: /Wireless Headphone/ })).toBeVisible();
  await expect(page.getByText("$39.99", { exact: true })).toBeVisible();
});

test("category card filters products", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Electronics Shop Now/ }).click();
  await expect(page).toHaveURL(/\/search\?category=electronics/);
  await expect(page.getByText("3 products found")).toBeVisible();
  await expect(page.getByRole("link", { name: /Smart Watch Series 9/ })).toBeVisible();
});

test("search shows an empty state and supports price sorting", async ({ page }) => {
  await page.goto("/search?q=product-that-does-not-exist");
  await expect(page.getByText("0 products found")).toBeVisible();
  await expect(page.getByText("No matching products found.", { exact: false })).toBeVisible();

  await page.goto("/search");
  await expect(page.getByText("10 products found")).toBeVisible();
  await page.getByLabel("Sort").selectOption("price-asc");
  await page.getByRole("button", { name: "Search →" }).click();
  await expect(page).toHaveURL(/sort=price-asc/);
  await expect(page.locator("a[href^='/products/']").first()).toHaveAttribute("href", "/products/stainless-steel-bottle");
});

test("API docs expose the implemented contract", async ({ page }) => {
  await page.goto("/docs");
  await expect(page.getByRole("heading", { name: "Storefront API" })).toBeVisible();
  await expect(page.getByText("/api/products", { exact: true })).toBeVisible();
  const response = await page.request.get("/swagger.json");
  expect(response.ok()).toBeTruthy();
  expect((await response.json()).openapi).toBe("3.0.3");
});

test("headphone bag respects the per-order limit across additions", async ({ page }) => {
  await page.goto("/products/wireless-headphone");
  const increase = page.getByRole("button", { name: "Increase quantity" });
  for (let count = 1; count < 7; count += 1) await increase.click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.locator("[data-bag-count]")).toHaveText("7");
  await expect(page.getByText("7 Wireless Headphones added.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Continue shopping" }).click();

  await increase.click();
  await increase.click();
  await expect(page.locator("[data-quantity-value]")).toHaveText("3");
  await expect(increase).toBeDisabled();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.locator("[data-bag-count]")).toHaveText("10");
  await expect(page.getByText("3 Wireless Headphones added.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Continue shopping" }).click();
  await expect(page.getByRole("button", { name: "Order limit reached" })).toBeDisabled();
});
