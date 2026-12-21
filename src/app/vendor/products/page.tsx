import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { money } from "@/lib/validation";
import { deleteProduct } from "@/lib/actions";
export default async function Page() {
  const user = await requireUser("vendor");
  const items = await rows<{
    id: number;
    title: string;
    price_cents: number;
    stock: number;
    status: string;
  }>(
    sql`SELECT p.* FROM products p JOIN vendors v ON v.id=p.vendor_id WHERE v.owner_id=${user.id} ORDER BY p.id DESC`,
  );
  return (
    <>
      <div className="section-head">
        <h1>Manage products</h1>
        <Link className="btn" href="/vendor/products/new">
          + Add product
        </Link>
      </div>
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>{p.title}</td>
                <td>{money(p.price_cents)}</td>
                <td>{p.stock}</td>
                <td>{p.status}</td>
                <td>
                  <div className="row">
                    <Link href={"/vendor/products/" + p.id + "/edit"}>
                      Edit
                    </Link>
                    <form action={deleteProduct.bind(null, p.id)}>
                      <button className="secondary">Remove listing</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
