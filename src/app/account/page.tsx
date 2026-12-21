import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
export default async function Page() {
  const user = await requireUser("buyer");
  const [stats] = await rows<{ orders: number; wishlist: number }>(
    sql`SELECT (SELECT count(*)::int FROM orders WHERE buyer_id=${user.id}) orders,(SELECT count(*)::int FROM wishlist_items WHERE user_id=${user.id}) wishlist`,
  );
  return (
    <>
      <h1 className="page-title">Welcome, {user.name}</h1>
      <p className="muted">Manage reservations and saved products.</p>
      <div className="stats">
        <Link className="panel" href="/account/orders">
          <strong>{stats.orders}</strong>My orders →
        </Link>
        <Link className="panel" href="/account/wishlist">
          <strong>{stats.wishlist}</strong>Wishlist →
        </Link>
        <Link className="panel" href="/products">
          <strong>Shop</strong>Explore products →
        </Link>
      </div>
    </>
  );
}
