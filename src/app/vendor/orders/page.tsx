import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { money } from "@/lib/validation";
import { orderStatus } from "@/lib/actions";
export default async function Page() {
  const user = await requireUser("vendor");
  const items = await rows<{
    id: number;
    name: string;
    status: string;
    title: string;
    quantity: number;
    unit_price_cents: number;
  }>(
    sql`SELECT o.id,o.status,u.name,p.title,i.quantity,i.unit_price_cents FROM orders o JOIN users u ON u.id=o.buyer_id JOIN order_items i ON i.order_id=o.id JOIN products p ON p.id=i.product_id JOIN vendors v ON v.id=p.vendor_id WHERE v.owner_id=${user.id} ORDER BY o.id DESC`,
  );
  return (
    <>
      <h1>Incoming orders</h1>
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Buyer</th>
              <th>Product</th>
              <th>Total</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((o, i) => (
              <tr key={i}>
                <td>#{o.id}</td>
                <td>{o.name}</td>
                <td>
                  {o.title} · {o.quantity}
                </td>
                <td>{money(o.quantity * o.unit_price_cents)}</td>
                <td>{o.status}</td>
                <td>
                  {["reserved", "confirmed"].includes(o.status) && (
                    <form action={orderStatus.bind(null, o.id)}>
                      <button
                        name="status"
                        value={
                          o.status === "reserved" ? "confirmed" : "completed"
                        }
                      >
                        {o.status === "reserved" ? "Confirm" : "Complete"}
                      </button>
                      <button
                        className="secondary"
                        name="status"
                        value="cancelled"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
