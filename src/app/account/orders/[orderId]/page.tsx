import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { money, positiveId } from "@/lib/validation";
export default async function Page({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const user = await requireUser("buyer");
  const id = positiveId((await params).orderId);
  if (!id.success) notFound();
  const order = (
    await rows<{ id: number; status: string; total_cents: number }>(
      sql`SELECT * FROM orders WHERE id=${id.data} AND buyer_id=${user.id}`,
    )
  )[0];
  if (!order) notFound();
  const items = await rows<{
    id: number;
    product_id: number;
    title: string;
    quantity: number;
    unit_price_cents: number;
  }>(
    sql`SELECT i.*,p.title FROM order_items i JOIN products p ON p.id=i.product_id WHERE order_id=${order.id}`,
  );
  return (
    <>
      <Link href="/account/orders">← My orders</Link>
      <div className="panel">
        <h1>Order #{order.id}</h1>
        <span className="pill">{order.status}</span>
        <p>
          Total: <strong>{money(order.total_cents)}</strong>
        </p>
        {items.map((i) => (
          <div className="review" key={i.id}>
            <Link href={"/products/" + i.product_id}>
              <h3>{i.title}</h3>
            </Link>
            <p>
              {i.quantity} · {money(i.unit_price_cents)}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
