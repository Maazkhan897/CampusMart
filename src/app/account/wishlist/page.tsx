import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { ProductGrid } from "@/components/ui";
import type { Product } from "@/lib/catalog";
import { ActionForm } from "@/components/forms";
import { wishlist } from "@/lib/actions";
export default async function Page() {
  const user = await requireUser("buyer");
  const items = await rows<Product>(
    sql`SELECT p.*,v.name vendor_name,v.slug,c.name category_name,(SELECT url FROM product_images WHERE product_id=p.id ORDER BY position LIMIT 1) image,NULL rating FROM wishlist_items w JOIN products p ON p.id=w.product_id JOIN vendors v ON v.id=p.vendor_id JOIN categories c ON c.id=p.category_id WHERE w.user_id=${user.id} AND p.status='published' AND v.status='approved'`,
  );
  return (
    <>
      <h1>My wishlist</h1>
      <ProductGrid items={items} />
      {items.map((p) => (
        <div className="row" key={p.id}>
          <span>{p.title}</span>
          <ActionForm action={wishlist.bind(null, p.id)} label="Remove" />
        </div>
      ))}
    </>
  );
}
