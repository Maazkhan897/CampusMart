"use client";
import { useActionState, useEffect, useState } from "react";
import type { State } from "@/lib/actions";
export function ActionForm({
  action,
  children,
  label,
  className = "form",
}: {
  action: (state: State, form: FormData) => Promise<State>;
  children?: React.ReactNode;
  label: string;
  className?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  return (
    <form action={dispatch} className={className}>
      {children}
      {state.error && (
        <div role="alert" className="error">
          {state.error}
        </div>
      )}
      {state.success && (
        <div role="status" className="success">
          {state.success}
        </div>
      )}
      <button disabled={pending}>{pending ? "Please wait…" : label}</button>
    </form>
  );
}
export function LiveStock({ id, initial }: { id: number; initial: number }) {
  const [stock, setStock] = useState(initial);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/products/" + id + "/stock", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.ok) {
          const data = await response.json();
          setStock(data.stock);
        }
      } catch {}
    }
    refresh();
    const timer = setInterval(refresh, 4000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [id]);
  return (
    <span className="pill" role="status">
      {stock > 0 ? stock + " in stock" : "Sold out"}
    </span>
  );
}
