import { NextResponse } from "next/server";
import { rows, sql } from "@/lib/db";
import { connection } from "next/server";
export async function GET() {
  await connection();
  const start = performance.now();
  try {
    await rows(sql`SELECT 1`);
    const duration_ms = Math.round(performance.now() - start);
    console.log(JSON.stringify({ event: "health", duration_ms }));
    return NextResponse.json(
      { status: "ok", database: "connected", duration_ms },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: { code: "DB_UNAVAILABLE", message: "Database unavailable" } },
      { status: 503 },
    );
  }
}
