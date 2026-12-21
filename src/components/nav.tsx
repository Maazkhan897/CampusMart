"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
const Suggestions = dynamic(() => import("./suggestions"), { ssr: false });
export function Nav({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Navigation">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={path === link.href ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
export function Search() {
  const router = useRouter(),
    params = useSearchParams(),
    pathname = usePathname();
  const [value, setValue] = useState(params.get("q") ?? "");
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) return;
    const timer = setTimeout(() => {
      if (pathname === "/products") {
        const next = new URLSearchParams(params.toString());
        if (value) next.set("q", value);
        else next.delete("q");
        next.delete("cursor");
        next.delete("page");
        if (next.toString() !== params.toString())
          router.replace("/products?" + next.toString());
      }
    }, 350);
    return () => {
      clearTimeout(timer);
    };
  }, [value, focused, pathname, params, router]);
  return (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault();
        setFocused(false);
        router.push("/products?q=" + encodeURIComponent(value));
      }}
    >
      <input
        aria-label="Search marketplace"
        placeholder="Search books, tech, campus finds..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 180)}
      />
      {focused && value.trim() && (
        <Suggestions query={value} onSelect={() => setFocused(false)} />
      )}
    </form>
  );
}
