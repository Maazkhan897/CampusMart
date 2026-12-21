import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { Nav, Search } from "./nav";
import { money } from "@/lib/validation";
import type { Product } from "@/lib/catalog";
export function Header() {
  return (
    <header className="topbar">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="navbar">
        <Link className="brand" href="/">
          Campus<span>Mart.</span>
        </Link>
        <Suspense fallback={<div className="search" />}>
          <Search />
        </Suspense>
        <Nav
          links={[
            { href: "/products", label: "Explore" },
            { href: "/vendors", label: "Vendors" },
            { href: "/help", label: "Help" },
            { href: "/account", label: "My account" },
          ]}
        />
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <Link className="brand" href="/">
          Campus<span>Mart.</span>
        </Link>
        <span>Made for the campus community.</span>
        <Link href="/help">Help centre</Link>
        <Link href="/vendor/dashboard">Sell on CampusMart</Link>
        <Link href="/admin">Admin</Link>
      </div>
    </footer>
  );
}
export function ProductGrid({
  items,
  eager = false,
}: {
  items: Product[];
  eager?: boolean;
}) {
  return items.length ? (
    <div className="grid">
      {items.map((p, index) => (
        <Link href={"/products/" + p.id} className="card" key={p.id}>
          <div className="photo">
            <Image
              src={p.image ?? "/images/category-1.webp"}
              alt={p.title}
              fill
              priority={eager && index === 0}
              sizes="(max-width: 600px) 45vw, (max-width: 900px) 30vw, 23vw"
            />
          </div>
          <div className="card-body">
            <div className="card-meta">
              <span>{p.category_name}</span>
              <span>{p.rating ? "★ " + p.rating : "New"}</span>
            </div>
            <h3>{p.title}</h3>
            <div className="price">{money(p.price_cents)}</div>
            <small className="muted">{p.vendor_name}</small>
          </div>
        </Link>
      ))}
    </div>
  ) : (
    <div className="empty">No products found. Try another search.</div>
  );
}
export function Skeleton() {
  return (
    <div className="container" aria-label="Loading content">
      <div
        className="skeleton"
        style={{ height: 40, width: "42%", marginBottom: 20 }}
      />
      <div className="grid">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    </div>
  );
}
