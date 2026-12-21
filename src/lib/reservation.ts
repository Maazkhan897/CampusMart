import { pool } from "./db";
export async function reserve(
  buyerId: number,
  productId: number,
  amount: number,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ price_cents: number }>(
      `UPDATE products p SET stock=stock-$1 WHERE p.id=$2 AND p.stock >= $1 AND p.status='published' AND EXISTS(SELECT 1 FROM vendors v WHERE v.id=p.vendor_id AND v.status='approved') RETURNING price_cents`,
      [amount, productId],
    );
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return null;
    }
    const price = result.rows[0].price_cents;
    const order = await client.query<{ id: number }>(
      "INSERT INTO orders(buyer_id,status,total_cents) VALUES($1,$2,$3) RETURNING id",
      [buyerId, "reserved", price * amount],
    );
    const id = order.rows[0].id;
    await client.query(
      "INSERT INTO order_items(order_id,product_id,quantity,unit_price_cents) VALUES($1,$2,$3,$4)",
      [id, productId, amount, price],
    );
    await client.query("COMMIT");
    return id;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
