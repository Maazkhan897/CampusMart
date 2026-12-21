import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { rows, sql } from "@/lib/db";
export async function proxy(request: NextRequest) {
  const token = request.cookies.get("campus_session")?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(
        token,
        new TextEncoder().encode(process.env.SESSION_SECRET!),
      );
      const match = request.nextUrl.pathname.match(
        /^\/account\/orders\/(\d+)$/,
      );
      if (match) {
        const owner = await rows(
          sql`SELECT id FROM orders WHERE id=${Number(match[1])} AND buyer_id=${Number(payload.sub)}`,
        );
        if (!owner.length)
          return new NextResponse(
            '<!doctype html><html lang="en"><meta charset="utf-8"><title>Order not found | CampusMart</title><body style="font-family:system-ui;padding:40px"><h1>Page not found</h1><p>This order is unavailable.</p><a href="/account/orders">My orders</a></body></html>',
            {
              status: 404,
              headers: {
                "Content-Type": "text/html; charset=utf-8",
                "Cache-Control": "no-store",
              },
            },
          );
      }
      return NextResponse.next();
    } catch {}
  }
  const url = new URL("/login", request.url);
  url.searchParams.set(
    "next",
    request.nextUrl.pathname + request.nextUrl.search,
  );
  return NextResponse.redirect(url);
}
export const config = {
  matcher: ["/account/:path*", "/vendor/:path*", "/admin/:path*"],
};
