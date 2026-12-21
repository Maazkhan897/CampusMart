import Link from "next/link";
import { Suspense } from "react";
import { ActionForm } from "@/components/forms";
import { login } from "@/lib/actions";
export const metadata = { title: "Sign in" };
export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <>
      <Link className="brand" href="/">
        Campus<span>Mart.</span>
      </Link>
      <h1>Welcome back</h1>
      <p className="muted">Sign in to your campus marketplace.</p>
      <Suspense fallback={<p>Loading form…</p>}>
        <Form searchParams={searchParams} />
      </Suspense>
    </>
  );
}
async function Form({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <>
      <ActionForm action={login} label="Sign in">
        <input type="hidden" name="next" value={next ?? "/"} />
        <label>
          Email address
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="current-password"
          />
        </label>
      </ActionForm>
      <p>
        <Link href={"/register?next=" + encodeURIComponent(next ?? "/")}>
          New here? Create an account
        </Link>
      </p>
    </>
  );
}
