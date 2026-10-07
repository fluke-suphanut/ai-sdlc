import { expect, test } from "@playwright/test";

test("shopper searches for headphones and adds two to the bag", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Discover Products You'll Love" })).toBeVisible();

  await page.getByRole("button", { name: "Open search" }).click();
  await page.getByRole("searchbox", { name: "Search products" }).fill("headphone");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/search\?q=headphone/);
  await expect(page.getByText("2 products found")).toBeVisible();

  await page.getByRole("link", { name: /Wireless Headphone/ }).click();
  await expect(page).toHaveURL(/\/products\/wireless-headphone/);
  await expect(page.getByRole("heading", { name: /Wireless Headphone/ })).toBeVisible();
  await expect(page.getByText("$39.99", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.locator("[data-quantity-value]")).toHaveText("2");
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.getByRole("dialog", { name: "Added to your bag." })).toContainText("2 Wireless Headphones added.");
  await expect(page.locator("[data-bag-count]")).toHaveText("2");

  await page.getByRole("button", { name: "Continue shopping" }).click();
  await page.getByRole("button", { name: "Open bag, 2 items" }).click();
  await expect(page.getByRole("dialog", { name: "Your bag" })).toContainText("$79.98 subtotal");
});
