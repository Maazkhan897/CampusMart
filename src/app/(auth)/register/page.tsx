import Link from "next/link";
import { Suspense } from "react";
import { ActionForm } from "@/components/forms";
import { register } from "@/lib/actions";
export const metadata = { title: "Register" };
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
      <h1>Join CampusMart</h1>
      <p className="muted">Create an account to get started.</p>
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
      <ActionForm action={register} label="Create account">
        <input type="hidden" name="next" value={next ?? "/"} />
        <label>
          Full name
          <input name="name" required minLength={2} />
        </label>
        <label>
          Account type
          <select name="role">
            <option value="buyer">Buyer</option>
            <option value="vendor">Vendor</option>
          </select>
        </label>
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
            autoComplete="new-password"
          />
        </label>
      </ActionForm>
      <p>
        <Link href={"/login?next=" + encodeURIComponent(next ?? "/")}>
          Already registered? Sign in
        </Link>
      </p>
    </>
  );
}
