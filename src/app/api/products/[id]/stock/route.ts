import { NextResponse } from "next/server";
import { rows, sql } from "@/lib/db";
import { positiveId } from "@/lib/validation";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = positiveId((await params).id);
  if (!id.success)
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "Invalid product ID" } },
      { status: 400 },
    );
  const [p] = await rows<{ stock: number }>(
    sql`SELECT p.stock FROM products p JOIN vendors v ON v.id=p.vendor_id WHERE p.id=${id.data} AND p.status='published' AND v.status='approved'`,
  );
  if (!p)
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Product not found" } },
      { status: 404 },
    );
  return NextResponse.json(p, { headers: { "Cache-Control": "no-store" } });
}
