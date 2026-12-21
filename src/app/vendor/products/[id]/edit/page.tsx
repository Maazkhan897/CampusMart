import { requireUser } from "@/lib/auth";
import { rows, sql } from "@/lib/db";
import { positiveId } from "@/lib/validation";
import { notFound } from "next/navigation";
import ProductForm from "../../_components/product-form";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("vendor");
  const id = positiveId((await params).id);
  if (!id.success) notFound();
  const item = (
    await rows<{
      id: number;
      title: string;
      description: string;
      category_id: number;
      price_cents: number;
      stock: number;
      status: string;
    }>(
      sql`SELECT p.* FROM products p JOIN vendors v ON v.id=p.vendor_id WHERE p.id=${id.data} AND v.owner_id=${user.id}`,
    )
  )[0];
  if (!item) notFound();
  return (
    <>
      <h1>Edit product</h1>
      <ProductForm item={item} />
    </>
  );
}
