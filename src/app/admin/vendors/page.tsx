import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { vendorStatus } from "@/lib/actions";
export default async function Page() {
  await requireUser("admin");
  const items = await rows<{
    id: number;
    name: string;
    status: string;
    email: string;
  }>(
    sql`SELECT v.*,u.email FROM vendors v JOIN users u ON u.id=v.owner_id ORDER BY v.id DESC`,
  );
  return (
    <>
      <h1>Vendor management</h1>
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Email</th>
              <th>Status</th>
              <th>Moderation</th>
            </tr>
          </thead>
          <tbody>
            {items.map((v) => (
              <tr key={v.id}>
                <td>{v.name}</td>
                <td>{v.email}</td>
                <td>{v.status}</td>
                <td>
                  <form action={vendorStatus.bind(null, v.id)}>
                    <button name="status" value="approved">
                      Approve
                    </button>
                    <button
                      className="secondary"
                      name="status"
                      value="suspended"
                    >
                      Suspend
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
