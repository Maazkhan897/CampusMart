import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { moderate } from "@/lib/actions";
export default async function Page() {
  await requireUser("admin");
  const [products, reviews] = await Promise.all([
    rows<{ id: number; title: string; status: string }>(
      sql`SELECT id,title,status FROM products ORDER BY id DESC LIMIT 100`,
    ),
    rows<{ id: number; body: string; rating: number }>(
      sql`SELECT id,body,rating FROM reviews ORDER BY id DESC LIMIT 100`,
    ),
  ]);
  return (
    <>
      <h1>Content moderation</h1>
      <div className="panel">
        <h2>Remove by ID</h2>
        <form action={moderate} className="form">
          <label>
            Type
            <select name="type">
              <option value="product">Product</option>
              <option value="review">Review</option>
            </select>
          </label>
          <label>
            ID
            <input type="number" name="id" min="1" required />
          </label>
          <button>Remove content</button>
        </form>
      </div>
      <div className="panel table-wrap">
        <h2>Recent listings</h2>
        <table>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.title}</td>
                <td>{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>Recent reviews</h2>
        <table>
          <tbody>
            {reviews.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.body}</td>
                <td>{r.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
