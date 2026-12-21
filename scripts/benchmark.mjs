import dotenv from "dotenv";
import pg from "pg";
import { writeFileSync, mkdirSync } from "node:fs";
dotenv.config({ path: ".env.local" });
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const c = await pool.connect();
const output = [];
const queries = [
  [
    "Category/price",
    "SELECT id FROM products WHERE category_id=2 AND status='published' ORDER BY price_cents,id LIMIT 20",
    "products_category_price",
  ],
  [
    "Order history",
    "SELECT id FROM orders WHERE buyer_id=52 ORDER BY created_at DESC",
    "orders_buyer_date",
  ],
  [
    "Vendor products",
    "SELECT id FROM products WHERE vendor_id=10 ORDER BY id",
    "products_vendor",
  ],
];
try {
  await c.query("ANALYZE");
  for (const [name, query, index] of queries) {
    await c.query("BEGIN");
    await c.query("DROP INDEX " + index);
    const before = await c.query("EXPLAIN (ANALYZE,BUFFERS) " + query);
    await c.query("ROLLBACK");
    const after = await c.query("EXPLAIN (ANALYZE,BUFFERS) " + query);
    output.push(
      name,
      "BEFORE",
      ...before.rows.map((r) => r["QUERY PLAN"]),
      "AFTER",
      ...after.rows.map((r) => r["QUERY PLAN"]),
      "",
    );
  }
  for (const query of [
    "SELECT id FROM products WHERE status='published' ORDER BY id OFFSET 1800 LIMIT 20",
    "SELECT id FROM products WHERE status='published' AND id>1800 ORDER BY id LIMIT 20",
  ]) {
    const plan = await c.query("EXPLAIN (ANALYZE,BUFFERS) " + query);
    output.push(query, ...plan.rows.map((r) => r["QUERY PLAN"]));
  }
  const products = await c.query(
    "SELECT id,vendor_id FROM products ORDER BY id LIMIT 20",
  );
  let count = 1;
  for (const p of products.rows) {
    await c.query("SELECT name FROM vendors WHERE id=$1", [p.vendor_id]);
    await c.query("SELECT avg(rating) FROM reviews WHERE product_id=$1", [
      p.id,
    ]);
    count += 2;
  }
  await c.query(
    "SELECT p.id,v.name,r.rating FROM products p JOIN vendors v ON v.id=p.vendor_id LEFT JOIN (SELECT product_id,avg(rating) rating FROM reviews GROUP BY product_id) r ON r.product_id=p.id ORDER BY p.id LIMIT 20",
  );
  output.push("N+1: " + count + " queries; joined query: 1");
  mkdirSync("evidence", { recursive: true });
  writeFileSync("evidence/query-plans.txt", output.join("\n"));
  console.log(output.join("\n"));
} finally {
  c.release();
  await pool.end();
}
