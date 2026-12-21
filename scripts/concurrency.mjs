import dotenv from "dotenv";
import pg from "pg";
import assert from "node:assert/strict";
dotenv.config({ path: ".env.local" });
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 4,
});
// Isolated one-unit fixture so the demonstration preserves existing inventory.
const fixture = await pool.query(
  "INSERT INTO products(vendor_id,category_id,title,description,price_cents,stock,status) VALUES(1,1,'Concurrency test fixture','Temporary reservation test',100,1,'published') RETURNING id",
);
const id = fixture.rows[0].id;
async function attempt(buyer) {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const result = await c.query(
      "UPDATE products SET stock=stock-1 WHERE id=$1 AND stock>=1 RETURNING price_cents",
      [id],
    );
    if (!result.rowCount) {
      await c.query("ROLLBACK");
      return false;
    }
    const order = await c.query(
      "INSERT INTO orders(buyer_id,status,total_cents) VALUES($1,'reserved',100) RETURNING id",
      [buyer],
    );
    await c.query(
      "INSERT INTO order_items(order_id,product_id,quantity,unit_price_cents) VALUES($1,$2,1,100)",
      [order.rows[0].id, id],
    );
    await c.query("COMMIT");
    return true;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
try {
  const results = await Promise.all([attempt(52), attempt(53)]);
  const stock = (
    await pool.query("SELECT stock FROM products WHERE id=$1", [id])
  ).rows[0].stock;
  assert.equal(results.filter(Boolean).length, 1);
  assert.equal(stock, 0);
  console.log(
    JSON.stringify({ attempts: results, remainingStock: stock, passed: true }),
  );
} finally {
  const orders = await pool.query(
    "DELETE FROM order_items WHERE product_id=$1 RETURNING order_id",
    [id],
  );
  for (const o of orders.rows)
    await pool.query("DELETE FROM orders WHERE id=$1", [o.order_id]);
  await pool.query("DELETE FROM products WHERE id=$1", [id]);
  await pool.end();
}
