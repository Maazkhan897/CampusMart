import type { MetadataRoute } from "next";
import { categories, vendors } from "@/lib/catalog";
import { rows, sql } from "@/lib/db";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [cats, shops, products] = await Promise.all([
    categories(),
    vendors(),
    rows<{ id: number }>(
      sql`SELECT p.id FROM products p JOIN vendors v ON v.id=p.vendor_id WHERE p.status='published' AND v.status='approved'`,
    ),
  ]);
  return [
    "",
    "/products",
    "/vendors",
    "/help",
    ...cats.map((c) => "/categories/" + c.path),
    ...shops.map((v) => "/vendors/" + v.slug),
    ...products.map((p) => "/products/" + p.id),
  ].map((path) => ({ url: base + path }));
}
