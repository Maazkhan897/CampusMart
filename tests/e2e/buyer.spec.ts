import { test, expect } from "@playwright/test";
test("register, browse, reserve, view order", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("E2E Buyer");
  await page
    .getByLabel("Email address")
    .fill("e2e-" + Date.now() + "@example.com");
  await page.getByLabel("Password").fill("Campus123!");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/account/);
  await page.goto("/products?q=Wireless");
  await expect(
    page.getByRole("heading", { name: "Explore marketplace" }),
  ).toBeVisible();
  await page.locator(".card").first().click();
  await page.getByRole("button", { name: "Reserve product" }).click();
  await expect(page).toHaveURL(/account\/orders\/\d+/);
  await expect(page.getByText("reserved", { exact: true })).toBeVisible();
});
