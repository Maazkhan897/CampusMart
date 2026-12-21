import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { money } from "@/lib/validation";
export default async function Page() {
  const user = await requireUser("buyer");
  const orders = await rows<{
    id: number;
    status: string;
    total_cents: number;
    created_at: Date;
  }>(
    sql`SELECT * FROM orders WHERE buyer_id=${user.id} ORDER BY created_at DESC,id DESC`,
  );
  return (
    <>
      <h1>My orders</h1>
      {orders.length ? (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={"/account/orders/" + o.id}>#{o.id} →</Link>
                  </td>
                  <td>{o.created_at.toLocaleDateString("en-PK")}</td>
                  <td>
                    <span className="pill">{o.status}</span>
                  </td>
                  <td>{money(o.total_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty">
          No reservations yet. <Link href="/products">Explore products</Link>
        </p>
      )}
    </>
  );
}
