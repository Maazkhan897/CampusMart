import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await client.query(readFileSync("db/001.sql", "utf8"));
  const count = await client.query("SELECT count(*)::int AS n FROM users");
  if (count.rows[0].n === 0) {
    const hash = await bcrypt.hash("Campus123!", 10);
    await client.query(
      "INSERT INTO users(email,password_hash,name,role) SELECT CASE WHEN i=1 THEN 'admin@campusmart.test' WHEN i=2 THEN 'vendor@campusmart.test' WHEN i=52 THEN 'buyer@campusmart.test' ELSE 'student'||i||'@campusmart.test' END,$1,'Campus Member '||i,CASE WHEN i=1 THEN 'admin' WHEN i<=51 THEN 'vendor' ELSE 'buyer' END FROM generate_series(1,500) i",
      [hash],
    );
    await client.query(
      "INSERT INTO vendors(owner_id,slug,name,description,status) SELECT i+1,'campus-shop-'||i,CASE i WHEN 1 THEN 'The Campus Bookshop' WHEN 2 THEN 'Student Tech Hub' WHEN 3 THEN 'Paper & Co.' ELSE 'Campus Shop '||i END,'Discover great finds from our student community.','approved' FROM generate_series(1,50) i",
    );
    await client.query(
      "INSERT INTO categories(slug,name,path) VALUES ('books','Books','books'),('technology','Technology','technology'),('stationery','Stationery','stationery'),('clothing','Clothing','clothing'),('food','Food & Drinks','food'),('services','Services','services')",
    );
    await client.query(
      "INSERT INTO categories(parent_id,slug,name,path) VALUES (1,'engineering','Engineering','books/engineering'),(7,'mechanics','Mechanics','books/engineering/mechanics')",
    );
    await client.query(
      `INSERT INTO products(vendor_id,category_id,title,description,price_cents,stock,status) SELECT (i-1)%50+1,CASE WHEN i=1 THEN 7 ELSE (i-1)%6+1 END,CASE WHEN i=1 THEN 'Second-hand Calculus Textbook' ELSE (ARRAY['Engineering Study Guide','Wireless Headphones','Notebook Set','Campus Hoodie','Coffee & Snacks','Peer Tutoring Session'])[(i-1)%6+1]||' ? Edition '||i END,'Affordable and quality-checked campus find, available for pickup on campus.',50000+(i*173)%450000,CASE WHEN i=1 THEN 1 ELSE 2+i%30 END,'published' FROM generate_series(1,2000) i`,
    );
    await client.query(
      "INSERT INTO product_images(product_id,url,position) SELECT id,'/images/category-'||CASE WHEN category_id>6 THEN 1 ELSE category_id END||'.webp',0 FROM products",
    );
    await client.query(
      "INSERT INTO orders(buyer_id,status,total_cents) SELECT 52+(i-1)%449,'completed',p.price_cents FROM generate_series(1,5000) i JOIN products p ON p.id=(i-1)%2000+1",
    );
    await client.query(
      "INSERT INTO order_items(order_id,product_id,quantity,unit_price_cents) SELECT o.id,p.id,1,p.price_cents FROM orders o JOIN products p ON p.id=(o.id-1)%2000+1",
    );
    await client.query(
      "INSERT INTO reviews(product_id,user_id,rating,body) SELECT i,52+(i-1)%449,4+i%2,'Great value and easy campus pickup.' FROM generate_series(1,100) i",
    );
  }
  await client.query(readFileSync("db/002.sql", "utf8"));
  await client.query("COMMIT");
  console.log("Database ready");
} catch (e) {
  await client.query("ROLLBACK");
  throw e;
} finally {
  client.release();
  await pool.end();
}
