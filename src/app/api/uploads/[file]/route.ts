import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!/^[a-f0-9-]{36}\.(jpeg|png|webp)$/.test(file))
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Image not found" } },
      { status: 404 },
    );
  try {
    const image = await readFile(
      path.join(process.cwd(), "public", "uploads", file),
    );
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/" + file.split(".").at(-1),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Image not found" } },
      { status: 404 },
    );
  }
}
