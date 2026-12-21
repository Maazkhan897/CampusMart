import Link from "next/link";
import { vendors } from "@/lib/catalog";
export const metadata = { title: "Campus vendors" };
export default async function Page() {
  const items = await vendors();
  return (
    <>
      <h1 className="page-title">Campus vendors</h1>
      <p className="muted">
        Meet the independent sellers behind your campus marketplace.
      </p>
      <div className="grid">
        {items.map((v) => (
          <Link className="panel" key={v.id} href={"/vendors/" + v.slug}>
            <span className="pill">Approved seller</span>
            <h2 style={{ marginTop: 15 }}>{v.name}</h2>
            <p>{v.description}</p>
            <span className="eyebrow">Visit storefront →</span>
          </Link>
        ))}
      </div>
    </>
  );
}
