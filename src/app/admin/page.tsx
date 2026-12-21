import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import Link from "next/link";
export default async function Page() {
  await requireUser("admin");
  const [stats] = await rows<{
    users: number;
    vendors: number;
    products: number;
    orders: number;
    pending: number;
  }>(
    sql`SELECT (SELECT count(*)::int FROM users) users,(SELECT count(*)::int FROM vendors) vendors,(SELECT count(*)::int FROM products) products,(SELECT count(*)::int FROM orders) orders,(SELECT count(*)::int FROM vendors WHERE status='pending') pending`,
  );
  return (
    <>
      <h1>Platform overview</h1>
      <div className="stats">
        {Object.entries(stats).map(([key, value]) => (
          <div className="panel" key={key}>
            <strong>{value}</strong>
            {key}
          </div>
        ))}
      </div>
      <Link href="/admin/vendors" className="btn">
        Manage vendors
      </Link>{" "}
      <Link href="/admin/reports" className="btn secondary">
        Moderation reports
      </Link>
    </>
  );
}
