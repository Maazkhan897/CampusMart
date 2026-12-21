import { test, expect } from "@playwright/test";
import dotenv from "dotenv";
import { Pool } from "pg";
dotenv.config({ path: ".env.local" });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
test("vendor approval, image upload, edit, buyer wishlist, reserve, fulfil, review, moderation", async ({
  browser,
}) => {
  test.setTimeout(120000);
  const vendor = await browser.newPage({ baseURL: "http://localhost:3000" }),
    admin = await browser.newPage({ baseURL: "http://localhost:3000" }),
    buyer = await browser.newPage({ baseURL: "http://localhost:3000" });
  const email = "vendor-test-" + Date.now() + "@example.com";
  let vendorId: number | undefined, productId: number | undefined;
  const title = "Workflow fixture " + Date.now();
  async function login(page: typeof vendor, email: string) {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password").fill("Campus123!");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL((url) => !url.pathname.startsWith("/login"));
  }
  try {
    await vendor.goto("/register");
    await vendor.getByLabel("Full name").fill(title);
    await vendor.getByLabel("Account type").selectOption("vendor");
    await vendor.getByLabel("Email address").fill(email);
    await vendor.getByLabel("Password").fill("Campus123!");
    await vendor.getByRole("button", { name: "Create account" }).click();
    await expect(vendor).toHaveURL(/vendor\/dashboard/);
    vendorId = (
      await pool.query(
        "SELECT v.id FROM vendors v JOIN users u ON u.id=v.owner_id WHERE u.email=$1",
        [email],
      )
    ).rows[0].id;
    await login(admin, "admin@campusmart.test");
    await admin.goto("/admin/vendors");
    const vendorRow = admin.getByRole("row").filter({ hasText: email });
    await vendorRow.getByRole("button", { name: "Approve" }).click();
    await expect(
      vendorRow.getByText("approved", { exact: true }),
    ).toBeVisible();
    await vendor.goto("/vendor/products/new");
    await vendor.getByLabel("Title").fill(title);
    await vendor
      .getByLabel("Description")
      .fill("An isolated workflow test listing.");
    await vendor.getByLabel("Price (minor units, 100 = PKR 1)").fill("25000");
    await vendor.getByLabel("Stock").fill("2");
    await vendor.getByLabel("Status").selectOption("published");
    await vendor
      .getByLabel("Photos (up to 5)")
      .setInputFiles("public/images/category-1.webp");
    await vendor.getByRole("button", { name: "Save / Publish now" }).click();
    await expect(vendor).toHaveURL(/vendor\/products$/);
    productId = (
      await pool.query(
        "SELECT id FROM products WHERE vendor_id=$1 AND title=$2",
        [vendorId, title],
      )
    ).rows[0].id;
    await login(buyer, "buyer@campusmart.test");
    await buyer.goto("/products/" + productId);
    await expect(buyer.getByRole("heading", { name: title })).toBeVisible();
    const pic = buyer.locator(".detail-photo img");
    await expect(pic).toBeVisible();
    await expect
      .poll(() =>
        pic.evaluate(
          (element: HTMLImageElement) =>
            element.complete && element.naturalWidth > 0,
        ),
      )
      .toBe(true);
    await buyer
      .getByRole("button", { name: /Save \/ remove wishlist/ })
      .click();
    await expect(buyer.getByText("Saved to wishlist.")).toBeVisible();
    await buyer.getByRole("button", { name: "Reserve product" }).click();
    await expect(buyer).toHaveURL(/account\/orders\/\d+/);
    const orderId = Number(buyer.url().split("/").at(-1));
    await vendor.goto("/vendor/orders");
    const orderRow = vendor.getByRole("row").filter({ hasText: "#" + orderId });
    await orderRow
      .getByRole("button", { name: "Confirm", exact: true })
      .click();
    await expect(
      orderRow.getByText("confirmed", { exact: true }),
    ).toBeVisible();
    await orderRow
      .getByRole("button", { name: "Complete", exact: true })
      .click();
    await expect(
      orderRow.getByText("completed", { exact: true }),
    ).toBeVisible();
    await buyer.goto("/products/" + productId);
    await buyer.getByLabel("Your review").fill("Workflow test review");
    await buyer.getByRole("button", { name: "Post review" }).click();
    await expect(buyer.getByText("Review published.")).toBeVisible();
    await buyer.getByRole("button", { name: "Reserve product" }).click();
    await expect(buyer).toHaveURL(/account\/orders\/\d+/);
    const cancelledId = Number(buyer.url().split("/").at(-1));
    await vendor.goto("/vendor/orders");
    const cancellation = vendor
      .getByRole("row")
      .filter({ hasText: "#" + cancelledId });
    await cancellation
      .getByRole("button", { name: "Cancel", exact: true })
      .click();
    await expect(
      cancellation.getByText("cancelled", { exact: true }),
    ).toBeVisible();
    await expect
      .poll(
        async () =>
          (
            await pool.query("SELECT stock FROM products WHERE id=$1", [
              productId,
            ])
          ).rows[0].stock,
      )
      .toBe(1);
    await admin.goto("/admin/reports");
    await admin.getByLabel("Type").selectOption("product");
    await admin.getByLabel("ID", { exact: true }).fill(String(productId));
    await admin.getByRole("button", { name: "Remove content" }).click();
    await expect
      .poll(
        async () =>
          (
            await pool.query("SELECT status FROM products WHERE id=$1", [
              productId,
            ])
          ).rows[0].status,
      )
      .toBe("draft");
  } finally {
    if (productId) {
      await pool.query("DELETE FROM wishlist_items WHERE product_id=$1", [
        productId,
      ]);
      await pool.query("DELETE FROM reviews WHERE product_id=$1", [productId]);
      const removed = await pool.query(
        "DELETE FROM order_items WHERE product_id=$1 RETURNING order_id",
        [productId],
      );
      for (const item of removed.rows)
        await pool.query("DELETE FROM orders WHERE id=$1", [item.order_id]);
      await pool.query("DELETE FROM products WHERE id=$1", [productId]);
    }
    if (vendorId)
      await pool.query("DELETE FROM vendors WHERE id=$1", [vendorId]);
    await pool.query("DELETE FROM users WHERE email=$1", [email]);
    await vendor.close();
    await admin.close();
    await buyer.close();
    await pool.end();
  }
});
