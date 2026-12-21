import { notFound } from "next/navigation";
import Link from "next/link";
import { categories, catalogue } from "@/lib/catalog";
import { ProductGrid } from "@/components/ui";
export async function generateStaticParams() {
  return (await categories())
    .filter((c) => !c.parent_id)
    .map((c) => ({ path: c.path.split("/") }));
}
async function category(path: string[]) {
  const c = (await categories()).find((c) => c.path === path.join("/"));
  if (!c) notFound();
  return c;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const c = await category((await params).path);
  return {
    title: c.name,
    description: "Shop " + c.name + " on CampusMart",
    openGraph: { images: ["/images/category-1.webp"] },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const c = await category((await params).path);
  const [result, cats] = await Promise.all([
    catalogue({ category: c.path }),
    categories(),
  ]);
  return (
    <>
      <Link href="/products" className="muted">
        ← All products
      </Link>
      <h1 className="page-title">{c.name}</h1>
      <div className="row">
        {cats
          .filter((x) => x.parent_id === c.id)
          .map((x) => (
            <Link
              key={x.id}
              className="btn secondary"
              href={"/categories/" + x.path}
            >
              {x.name}
            </Link>
          ))}
      </div>
      <div className="section-head">
        <h2>Available products</h2>
        <Link href={"/products?category=" + c.path}>View catalogue →</Link>
      </div>
      <ProductGrid items={result.items} />
    </>
  );
}
