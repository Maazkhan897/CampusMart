import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { redirect } from "next/navigation";
import { rows, sql } from "./db";
export type Role = "buyer" | "vendor" | "admin";
export type User = { id: number; name: string; email: string; role: Role };
const secret = () => new TextEncoder().encode(process.env.SESSION_SECRET!);
export async function sessionToken(id: number) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(id))
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get("campus_session")?.value;
  if (!token) return null;
  let id: number;
  try {
    id = Number((await jwtVerify(token, secret())).payload.sub);
  } catch {
    return null;
  }
  return (
    (
      await rows<User>(sql`SELECT id,name,email,role FROM users WHERE id=${id}`)
    )[0] ?? null
  );
}
export async function requireUser(role?: Role) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect("/");
  return user;
}
export async function setSession(id: number) {
  (await cookies()).set("campus_session", await sessionToken(id), {
    httpOnly: true,
    sameSite: "lax",
    secure:
      process.env.NODE_ENV === "production" &&
      process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https:"),
    path: "/",
    maxAge: 604800,
  });
}
