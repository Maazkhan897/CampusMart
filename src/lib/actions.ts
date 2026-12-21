"use server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { updateTag, revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { rows, sql, pool } from "./db";
import {
  credentials,
  registration,
  productSchema,
  quantity,
  safeNext,
  positiveId,
} from "./validation";
import { currentUser, requireUser, setSession } from "./auth";
import { reserve } from "./reservation";
import { z } from "zod";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
export type State = { error?: string; success?: string };
export async function login(_: State, form: FormData): Promise<State> {
  const data = credentials.safeParse(Object.fromEntries(form));
  if (!data.success)
    return {
      error: "Enter a valid email and password of at least 8 characters.",
    };
  const { email, password } = data.data;
  const attempts = await rows<{ attempts: number }>(
    sql`INSERT INTO login_attempts VALUES(${email},1,now()) ON CONFLICT(email) DO UPDATE SET attempts=CASE WHEN login_attempts.window_start<now()-interval '15 minutes' THEN 1 ELSE login_attempts.attempts+1 END,window_start=CASE WHEN login_attempts.window_start<now()-interval '15 minutes' THEN now() ELSE login_attempts.window_start END RETURNING attempts`,
  );
  if (attempts[0].attempts > 10)
    return { error: "Too many attempts. Try again in 15 minutes." };
  const user = (
    await rows<{ id: number; password_hash: string; role: string }>(
      sql`SELECT id,password_hash,role FROM users WHERE email=${email}`,
    )
  )[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return { error: "Email or password is incorrect." };
  await rows(sql`DELETE FROM login_attempts WHERE email=${email}`);
  await setSession(user.id);
  const next = safeNext(form.get("next"));
  redirect(
    next === "/"
      ? user.role === "vendor"
        ? "/vendor/dashboard"
        : user.role === "admin"
          ? "/admin"
          : "/account"
      : next,
  );
}
export async function register(_: State, form: FormData): Promise<State> {
  const parsed = registration.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return {
      error:
        "Please enter a valid name, email, role and password (8?72 characters).",
    };
  const { name, email, password, role } = parsed.data;
  const hash = await bcrypt.hash(password, 10);
  const client = await pool.connect();
  let id: number;
  try {
    await client.query("BEGIN");
    const result = await client.query(
      "INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) ON CONFLICT(email) DO NOTHING RETURNING id",
      [name, email, hash, role],
    );
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return { error: "This email is already registered." };
    }
    id = result.rows[0].id;
    if (role === "vendor")
      await client.query(
        "INSERT INTO vendors(owner_id,slug,name,description,status) VALUES($1,$2,$3,$4,$5)",
        [id, "vendor-" + id, name, "New campus vendor", "pending"],
      );
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
  await setSession(id);
  redirect(
    role === "vendor"
      ? "/vendor/dashboard"
      : safeNext(form.get("next")) === "/"
        ? "/account"
        : safeNext(form.get("next")),
  );
}
export async function logout() {
  (await cookies()).delete("campus_session");
  redirect("/");
}
export async function reserveAction(
  id: number,
  _: State,
  form: FormData,
): Promise<State> {
  const user = await currentUser();
  if (!user) redirect("/login?next=" + encodeURIComponent("/products/" + id));
  if (user.role !== "buyer")
    return { error: "Only buyer accounts can reserve products." };
  const amount = quantity.safeParse(form.get("quantity"));
  if (!amount.success) return { error: "Choose a quantity from 1 to 100." };
  const order = await reserve(user.id, id, amount.data);
  if (!order)
    return {
      error:
        "Insufficient stock. Another buyer may have reserved the last unit.",
    };
  updateTag("products");
  updateTag("product:" + id);
  redirect("/account/orders/" + order);
}
export async function wishlist(id: number): Promise<State> {
  const user = await currentUser();
  if (!user) redirect("/login?next=" + encodeURIComponent("/products/" + id));
  if (user.role !== "buyer") return { error: "Only buyers can save products." };
  const removed = await rows(
    sql`DELETE FROM wishlist_items WHERE user_id=${user.id} AND product_id=${id} RETURNING product_id`,
  );
  if (!removed.length) {
    const added = await rows(
      sql`INSERT INTO wishlist_items SELECT ${user.id},p.id FROM products p JOIN vendors v ON v.id=p.vendor_id WHERE p.id=${id} AND p.status='published' AND v.status='approved' ON CONFLICT DO NOTHING RETURNING product_id`,
    );
    if (!added.length) return { error: "Product unavailable." };
  }
  revalidatePath("/account/wishlist");
  return {
    success: removed.length ? "Removed from wishlist." : "Saved to wishlist.",
  };
}
export async function review(
  id: number,
  _: State,
  form: FormData,
): Promise<State> {
  const user = await requireUser("buyer");
  const data = z
    .object({
      rating: z.coerce.number().int().min(1).max(5),
      body: z.string().trim().min(5).max(1000),
    })
    .safeParse(Object.fromEntries(form));
  if (!data.success)
    return { error: "Enter a rating and at least five characters." };
  const result = await rows(
    sql`INSERT INTO reviews(product_id,user_id,rating,body) SELECT ${id},${user.id},${data.data.rating},${data.data.body} WHERE EXISTS(SELECT 1 FROM orders o JOIN order_items i ON i.order_id=o.id WHERE o.buyer_id=${user.id} AND o.status='completed' AND i.product_id=${id}) ON CONFLICT(product_id,user_id) DO NOTHING RETURNING id`,
  );
  if (!result.length)
    return {
      error: "A completed order is required, and each buyer may review once.",
    };
  updateTag("products");
  revalidatePath("/products/" + id);
  return { success: "Review published." };
}
export async function saveProduct(
  id: number | null,
  _: State,
  form: FormData,
): Promise<State> {
  const user = await requireUser("vendor");
  const vendor = (
    await rows<{ id: number; slug: string; status: string }>(
      sql`SELECT id,slug,status FROM vendors WHERE owner_id=${user.id}`,
    )
  )[0];
  if (!vendor) return { error: "Vendor profile unavailable." };
  const data = productSchema.safeParse(Object.fromEntries(form));
  if (!data.success)
    return {
      error:
        "Check title, description, category, price in minor units and stock.",
    };
  const p = data.data;
  if (p.status === "published" && vendor.status !== "approved")
    return { error: "Your vendor must be approved before publishing." };
  const files = form
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (
    files.length > 5 ||
    files.some(
      (f) =>
        f.size > 5 * 1024 * 1024 ||
        !["image/jpeg", "image/png", "image/webp"].includes(f.type),
    )
  )
    return {
      error: "Upload up to five JPEG, PNG or WebP files, each at most 5 MB.",
    };
  const imageUrls: string[] = [];
  for (const file of files) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const valid =
      file.type === "image/jpeg"
        ? buffer[0] === 255 && buffer[1] === 216
        : file.type === "image/png"
          ? buffer
              .subarray(0, 8)
              .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
          : buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP";
    if (!valid) return { error: "Invalid image content." };
    const ext = file.type.split("/")[1];
    const filename = randomUUID() + "." + ext;
    await mkdir(path.join(process.cwd(), "public", "uploads"), {
      recursive: true,
    });
    await writeFile(
      path.join(process.cwd(), "public", "uploads", filename),
      buffer,
    );
    imageUrls.push("/api/uploads/" + filename);
  }
  const client = await pool.connect();
  let productId: number;
  try {
    await client.query("BEGIN");
    const result = id
      ? await client.query(
          "UPDATE products SET title=$1,description=$2,category_id=$3,price_cents=$4,stock=$5,status=$6,updated_at=now() WHERE id=$7 AND vendor_id=$8 RETURNING id",
          [
            p.title,
            p.description,
            p.category,
            p.price,
            p.stock,
            p.status,
            id,
            vendor.id,
          ],
        )
      : await client.query(
          "INSERT INTO products(title,description,category_id,price_cents,stock,status,vendor_id) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id",
          [
            p.title,
            p.description,
            p.category,
            p.price,
            p.stock,
            p.status,
            vendor.id,
          ],
        );
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return { error: "Product not found." };
    }
    productId = result.rows[0].id;
    if (imageUrls.length) {
      await client.query("DELETE FROM product_images WHERE product_id=$1", [
        productId,
      ]);
      for (const [position, url] of imageUrls.entries())
        await client.query(
          "INSERT INTO product_images(product_id,url,position) VALUES($1,$2,$3)",
          [productId, url, position],
        );
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
  updateTag("products");
  updateTag("product:" + productId);
  updateTag("vendor:" + vendor.slug);
  revalidatePath("/products");
  revalidatePath("/products/" + productId);
  revalidatePath("/vendors/" + vendor.slug);
  revalidatePath("/");
  redirect("/vendor/products");
}
export async function deleteProduct(id: number) {
  const user = await requireUser("vendor");
  await rows(
    sql`UPDATE products SET status='draft' WHERE id=${id} AND vendor_id IN (SELECT id FROM vendors WHERE owner_id=${user.id})`,
  );
  updateTag("products");
  updateTag("product:" + id);
  revalidatePath("/vendor/products");
}
export async function orderStatus(id: number, form: FormData) {
  const user = await requireUser("vendor");
  const status = form.get("status");
  if (status === "cancelled") {
    await rows(sql`WITH cancelled AS (
      UPDATE orders o SET status='cancelled'
      WHERE o.id=${id} AND o.status IN ('reserved','confirmed')
      AND EXISTS(SELECT 1 FROM order_items i JOIN products p ON p.id=i.product_id JOIN vendors v ON v.id=p.vendor_id WHERE i.order_id=o.id AND v.owner_id=${user.id})
      AND NOT EXISTS(SELECT 1 FROM order_items i JOIN products p ON p.id=i.product_id JOIN vendors v ON v.id=p.vendor_id WHERE i.order_id=o.id AND v.owner_id<>${user.id})
      RETURNING o.id
    ), restored AS (
      SELECT i.product_id, SUM(i.quantity)::int AS quantity FROM order_items i JOIN cancelled c ON c.id=i.order_id GROUP BY i.product_id
    ) UPDATE products p SET stock=p.stock+restored.quantity FROM restored WHERE p.id=restored.product_id`);
    updateTag("products");
    revalidatePath("/vendor/orders");
    return;
  }
  if (status !== "confirmed" && status !== "completed") return;
  await rows(
    sql`UPDATE orders o SET status=${status} WHERE o.id=${id} AND o.status=${status === "confirmed" ? "reserved" : "confirmed"} AND EXISTS(SELECT 1 FROM order_items i JOIN products p ON p.id=i.product_id JOIN vendors v ON v.id=p.vendor_id WHERE i.order_id=o.id AND v.owner_id=${user.id}) AND NOT EXISTS(SELECT 1 FROM order_items i JOIN products p ON p.id=i.product_id JOIN vendors v ON v.id=p.vendor_id WHERE i.order_id=o.id AND v.owner_id<>${user.id})`,
  );
  revalidatePath("/vendor/orders");
}
export async function vendorStatus(id: number, form: FormData) {
  await requireUser("admin");
  const status = form.get("status");
  if (status !== "approved" && status !== "suspended") return;
  await rows(sql`UPDATE vendors SET status=${status} WHERE id=${id}`);
  updateTag("vendors");
  updateTag("products");
  revalidatePath("/admin/vendors");
}
export async function moderate(form: FormData) {
  await requireUser("admin");
  const id = positiveId(form.get("id"));
  if (!id.success) return;
  if (form.get("type") === "review")
    await rows(sql`DELETE FROM reviews WHERE id=${id.data}`);
  else await rows(sql`UPDATE products SET status='draft' WHERE id=${id.data}`);
  updateTag("products");
  revalidatePath("/admin/reports");
}

export async function saveProfile(_: State, form: FormData): Promise<State> {
  const user = await requireUser("vendor");
  const data = z
    .object({
      name: z.string().trim().min(2).max(100),
      description: z.string().trim().min(5).max(1000),
    })
    .safeParse(Object.fromEntries(form));
  if (!data.success) return { error: "Enter a name and description." };
  const [vendor] = await rows<{ slug: string }>(
    sql`UPDATE vendors SET name=${data.data.name},description=${data.data.description} WHERE owner_id=${user.id} RETURNING slug`,
  );
  if (!vendor) return { error: "Vendor not found." };
  updateTag("vendors");
  updateTag("products");
  updateTag("vendor:" + vendor.slug);
  revalidatePath("/vendor/dashboard");
  return { success: "Storefront updated." };
}
