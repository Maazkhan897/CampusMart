import { cacheLife, cacheTag } from "next/cache";
import { rows, sql } from "./db";
export type Product = {
  id: number;
  title: string;
  description: string;
  price_cents: number;
  stock: number;
  vendor_id: number;
  vendor_name: string;
  slug: string;
  category_id: number;
  category_name: string;
  image: string | null;
  rating: string | null;
  status: string;
};
export type Vendor = {
  id: number;
  name: string;
  slug: string;
  description: string;
  status: string;
};
export type Category = {
  id: number;
  name: string;
  path: string;
  parent_id: number | null;
};
const select = sql`SELECT p.*,v.name AS vendor_name,v.slug,c.name AS category_name,(SELECT url FROM product_images WHERE product_id=p.id ORDER BY position LIMIT 1) AS image,r.rating FROM products p JOIN vendors v ON v.id=p.vendor_id JOIN categories c ON c.id=p.category_id LEFT JOIN (SELECT product_id,round(avg(rating),1)::text AS rating FROM reviews GROUP BY product_id) r ON r.product_id=p.id`;
export type Filters = {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
  cursor?: string;
};
export async function catalogue(filters: Filters = {}) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products");
  const order =
    filters.sort === "price-low"
      ? sql`p.price_cents ASC,p.id ASC`
      : filters.sort === "price-high"
        ? sql`p.price_cents DESC,p.id DESC`
        : sql`p.id ASC`;
  const conditions = [sql`p.status='published' AND v.status='approved'`];
  if (filters.q)
    conditions.push(
      sql`(p.title ILIKE ${"%" + filters.q.slice(0, 150) + "%"} OR p.description ILIKE ${"%" + filters.q.slice(0, 150) + "%"})`,
    );
  if (filters.category)
    conditions.push(
      sql`(c.path=${filters.category} OR c.path LIKE ${filters.category + "/%"})`,
    );
  if (filters.min && Number.isFinite(Number(filters.min)))
    conditions.push(
      sql`p.price_cents >= ${Math.round(Number(filters.min) * 100)}`,
    );
  if (filters.max && Number.isFinite(Number(filters.max)))
    conditions.push(
      sql`p.price_cents <= ${Math.round(Number(filters.max) * 100)}`,
    );
  const cursor = filters.cursor?.split(":").map(Number);
  if (cursor?.length === 2 && cursor.every(Number.isFinite)) {
    const [price, id] = cursor;
    conditions.push(
      filters.sort === "price-low"
        ? sql`(p.price_cents,p.id)>(${price},${id})`
        : filters.sort === "price-high"
          ? sql`(p.price_cents,p.id)<(${price},${id})`
          : sql`p.id>${id}`,
    );
  }
  const items = await rows<Product>(
    sql`${select} WHERE ${sql.join(conditions, sql` AND `)} ORDER BY ${order} LIMIT 21`,
  );
  const more = items.length > 20;
  const list = items.slice(0, 20);
  const last = list.at(-1);
  return {
    items: list,
    next: more && last ? `${last.price_cents}:${last.id}` : null,
  };
}
export async function product(id: number) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products", `product:${id}`);
  return (
    (
      await rows<Product>(
        sql`${select} WHERE p.id=${id} AND p.status='published' AND v.status='approved'`,
      )
    )[0] ?? null
  );
}
export async function categories() {
  "use cache";
  cacheLife("days");
  cacheTag("categories");
  return rows<Category>(sql`SELECT * FROM categories ORDER BY id`);
}
export async function vendors() {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("vendors");
  return rows<Vendor>(
    sql`SELECT * FROM vendors WHERE status='approved' ORDER BY id`,
  );
}
export async function storefront(slug: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("vendors", "products", `vendor:${slug}`);
  const vendor = (
    await rows<Vendor>(
      sql`SELECT * FROM vendors WHERE slug=${slug} AND status='approved'`,
    )
  )[0];
  return vendor
    ? {
        vendor,
        items: await rows<Product>(
          sql`${select} WHERE p.vendor_id=${vendor.id} AND p.status='published' ORDER BY p.id LIMIT 40`,
        ),
      }
    : null;
}
