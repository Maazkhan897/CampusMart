import { NextRequest, NextResponse } from "next/server";
import { catalogue } from "@/lib/catalog";
import { z } from "zod";
const schema = z.object({
  q: z.string().max(150).optional(),
  category: z.string().max(150).optional(),
  cursor: z
    .string()
    .regex(/^\d+:\d+$/)
    .optional(),
});
export async function GET(request: NextRequest) {
  const start = performance.now();
  const result = schema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!result.success)
    return NextResponse.json(
      {
        error: { code: "INVALID_INPUT", message: "Invalid search parameters" },
      },
      { status: 400 },
    );
  const data = await catalogue(result.data);
  console.log(
    JSON.stringify({
      event: "products_api",
      duration_ms: Math.round(performance.now() - start),
    }),
  );
  return NextResponse.json(data);
}
