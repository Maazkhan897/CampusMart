import { NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
export async function POST(request: Request) {
  const expected = process.env.REVALIDATE_SECRET;
  const provided = request.headers.get("x-revalidate-secret");
  if (!provided)
    return NextResponse.json(
      { error: { code: "UNAUTHENTICATED", message: "Secret required" } },
      { status: 401 },
    );
  if (
    !expected ||
    Buffer.byteLength(expected) !== Buffer.byteLength(provided) ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(provided))
  )
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Invalid secret" } },
      { status: 403 },
    );
  const input = z
    .object({
      tag: z
        .string()
        .regex(/^(products|vendors|categories|product:\d+|vendor:[a-z0-9-]+)$/)
        .optional(),
      path: z
        .string()
        .regex(/^\/(products|vendors|categories)(\/[a-z0-9/-]+)?$/)
        .optional(),
    })
    .refine((v) => v.tag || v.path)
    .safeParse(await request.json().catch(() => null));
  if (!input.success)
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: "Invalid tag or path" } },
      { status: 400 },
    );
  if (input.data.tag) revalidateTag(input.data.tag, "max");
  if (input.data.path) revalidatePath(input.data.path);
  return NextResponse.json({ revalidated: true });
}
