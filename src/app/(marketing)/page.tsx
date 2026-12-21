import Image from "next/image";
import Link from "next/link";
import { catalogue, categories } from "@/lib/catalog";
import { ProductGrid } from "@/components/ui";
export default async function Home() {
  const [result, cats] = await Promise.all([catalogue(), categories()]);
  return (
    <>
      <section className="hero">
        <div>
          <div className="eyebrow">The campus marketplace</div>
          <h1>Find more. Spend less. Shop local.</h1>
          <p>
            Discover student-run shops, pre-loved books, everyday essentials and
            campus services all in one place.
          </p>
          <Link href="/products" className="btn">
            Explore marketplace →
          </Link>
        </div>
        <div className="hero-media">
          <Image
            src="/images/hero.webp"
            alt="Books and study essentials on a desk"
            fill
            priority
            sizes="(max-width: 600px) 82vw, 38vw"
          />
        </div>
      </section>
      <div className="section-head">
        <div>
          <h2>Shop by category</h2>
          <p>Find what you need for campus life.</p>
        </div>
      </div>
      <div className="category-grid">
        {cats
          .filter((c) => !c.parent_id)
          .map((c, i) => (
            <Link
              className="category"
              href={"/categories/" + c.path}
              key={c.id}
            >
              <b aria-hidden="true">
                {["📚", "💻", "✏️", "👕", "☕", "🤝"][i]}
              </b>
              {c.name}
            </Link>
          ))}
      </div>
      <div className="section-head">
        <div>
          <h2>Featured finds</h2>
          <p>Discover popular products from your campus community.</p>
        </div>
        <Link href="/products">View all →</Link>
      </div>
      <ProductGrid items={result.items.slice(0, 8)} />
    </>
  );
}
