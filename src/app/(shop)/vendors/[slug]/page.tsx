import { notFound } from "next/navigation";
import { vendors, storefront } from "@/lib/catalog";
import { ProductGrid } from "@/components/ui";
export async function generateStaticParams() {
  return (await vendors()).slice(0, 5).map((v) => ({ slug: v.slug }));
}
async function get(slug: string) {
  const value = await storefront(slug);
  if (!value) notFound();
  return value;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { vendor } = await get((await params).slug);
  return {
    title: vendor.name,
    description: vendor.description,
    openGraph: { images: ["/images/hero.webp"] },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { vendor, items } = await get((await params).slug);
  return (
    <>
      <div className="panel">
        <span className="pill">Approved campus seller</span>
        <h1 className="page-title">{vendor.name}</h1>
        <p>{vendor.description}</p>
      </div>
      <h2>Products from this seller</h2>
      <ProductGrid items={items} />
    </>
  );
}
