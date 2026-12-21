import { ActionForm } from "@/components/forms";
import { saveProfile } from "@/lib/actions";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { money } from "@/lib/validation";
export default async function Page() {
  const user = await requireUser("vendor");
  const [v] = await rows<{
    id: number;
    name: string;
    status: string;
    slug: string;
    description: string;
  }>(sql`SELECT * FROM vendors WHERE owner_id=${user.id}`);
  const [stats] = await rows<{
    products: number;
    orders: number;
    revenue: number;
  }>(
    sql`SELECT (SELECT count(*)::int FROM products WHERE vendor_id=${v.id}) products,count(DISTINCT o.id)::int orders,coalesce(sum(i.quantity*i.unit_price_cents) FILTER(WHERE o.status='completed'),0)::int revenue FROM order_items i JOIN products p ON p.id=i.product_id JOIN orders o ON o.id=i.order_id WHERE p.vendor_id=${v.id}`,
  );
  return (
    <>
      <h1>Vendor dashboard</h1>
      <p>
        {v.name} ? <span className="pill">{v.status}</span>
      </p>
      <div className="stats">
        <div className="panel">
          <strong>{stats.products}</strong>Products
        </div>
        <div className="panel">
          <strong>{stats.orders}</strong>Incoming orders
        </div>
        <div className="panel">
          <strong>{money(stats.revenue)}</strong>Completed sales
        </div>
      </div>
      <Link className="btn" href="/vendor/products/new">
        Add product
      </Link>{" "}
      <Link className="btn secondary" href={"/vendors/" + v.slug}>
        View storefront
      </Link>
      <div className="panel">
        <h2>Edit storefront profile</h2>
        <ActionForm action={saveProfile} label="Save profile">
          <label>
            Shop name
            <input name="name" defaultValue={v.name} required />
          </label>
          <label>
            Description
            <textarea
              name="description"
              defaultValue={v.description}
              required
            />
          </label>
        </ActionForm>
      </div>
    </>
  );
}
