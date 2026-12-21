import Link from "next/link";
import { Suspense } from "react";
import { catalogue, categories, type Filters } from "@/lib/catalog";
import { ProductGrid, Skeleton } from "@/components/ui";
export const metadata = { title: "Explore products" };
export default function Page({
  searchParams,
}: {
  searchParams: Promise<Filters>;
}) {
  return (
    <>
      <h1 className="page-title">Explore marketplace</h1>
      <p className="muted">Find products and services from campus sellers.</p>
      <Suspense fallback={<Skeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}
async function Results({ searchParams }: { searchParams: Promise<Filters> }) {
  const filters = await searchParams;
  const [result, cats] = await Promise.all([catalogue(filters), categories()]);
  const page = Math.max(1, Number(filters.page) || 1);
  const next = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => typeof v === "string") as [
      string,
      string,
    ][],
  );
  if (result.next) next.set("cursor", result.next);
  next.set("page", String(page + 1));
  return (
    <>
      <form className="filters" action="/products">
        <label>
          Search
          <input
            name="q"
            defaultValue={filters.q}
            placeholder="Calculus textbook"
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={filters.category ?? ""}>
            <option value="">All categories</option>
            {cats.map((c) => (
              <option key={c.id} value={c.path}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Min PKR
          <input name="min" type="number" min="0" defaultValue={filters.min} />
        </label>
        <label>
          Max PKR
          <input name="max" type="number" min="0" defaultValue={filters.max} />
        </label>
        <label>
          Sort
          <select name="sort" defaultValue={filters.sort ?? ""}>
            <option value="">Featured</option>
            <option value="price-low">Price low to high</option>
            <option value="price-high">Price high to low</option>
          </select>
        </label>
        <button>Apply filters</button>
      </form>
      <div className="section-head">
        <span className="muted">
          Page {page} · {result.items.length} products
        </span>
        <Link href="/products">Clear filters</Link>
      </div>
      <ProductGrid items={result.items} eager />
      <div className="pagination">
        {page > 1 && (
          <Link className="btn secondary" href="/products">
            First page
          </Link>
        )}
        {result.next && (
          <Link className="btn" href={"/products?" + next}>
            Next page →
          </Link>
        )}
      </div>
    </>
  );
}
