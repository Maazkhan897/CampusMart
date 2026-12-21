import { connection } from "next/server";
import { cacheTag, cacheLife } from "next/cache";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { product } from "@/lib/catalog";
import { rows, sql } from "@/lib/db";
import { money, positiveId } from "@/lib/validation";
import { ActionForm, LiveStock } from "@/components/forms";
import { reserveAction, wishlist, review } from "@/lib/actions";
export async function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }, { id: "3" }];
}
async function get(id: string) {
  const parsed = positiveId(id);
  if (!parsed.success) notFound();
  const item = await product(parsed.data);
  if (!item) notFound();
  return item;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const p = await get((await params).id);
  return {
    title: p.title,
    description: p.description,
    openGraph: { images: [p.image ?? "/images/category-1.webp"] },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const p = await get((await params).id);
  const json = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.description,
    image: p.image,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: p.price_cents / 100,
      availability: p.stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(json).replace(/</g, "\u003c"),
        }}
      />
      <div className="breadcrumb">
        <Link href="/products">Products</Link> / {p.category_name}
      </div>
      <div className="detail">
        <div>
          <div className="detail-photo">
            <Image
              src={p.image ?? "/images/category-1.webp"}
              alt={p.title}
              fill
              priority
              sizes="(max-width:600px) 100vw,50vw"
            />
          </div>
          <Suspense fallback={null}>
            <Gallery id={p.id} />
          </Suspense>
        </div>
        <div>
          <span className="eyebrow">{p.category_name}</span>
          <h1>{p.title}</h1>
          <Link href={"/vendors/" + p.slug} className="muted">
            Sold by {p.vendor_name} →
          </Link>
          <p>{p.description}</p>
          <div className="row">
            <span className="price" style={{ fontSize: 32 }}>
              {money(p.price_cents)}
            </span>
            <LiveStock id={p.id} initial={p.stock} />
          </div>
          <div className="panel stack">
            <ActionForm
              action={reserveAction.bind(null, p.id)}
              label="Reserve product"
            >
              <label>
                Quantity
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max="100"
                  defaultValue="1"
                  required
                />
              </label>
            </ActionForm>
            <ActionForm
              action={wishlist.bind(null, p.id)}
              label="♡ Save / remove wishlist"
            />
          </div>
          <p>Campus pickup · Pay the vendor when collecting.</p>
        </div>
      </div>
      <div className="panel">
        <h2>Buyer reviews</h2>
        <Suspense fallback={<div className="skeleton" />}>
          <Reviews id={p.id} />
        </Suspense>
        <h3>Write a review</h3>
        <ActionForm action={review.bind(null, p.id)} label="Post review">
          <label>
            Rating
            <select name="rating">
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Your review
            <textarea name="body" minLength={5} required />
          </label>
        </ActionForm>
      </div>
    </>
  );
}
async function Reviews({ id }: { id: number }) {
  await connection();
  const items = await rows<{
    id: number;
    rating: number;
    body: string;
    name: string;
  }>(
    sql`SELECT r.*,u.name FROM reviews r JOIN users u ON u.id=r.user_id WHERE product_id=${id} ORDER BY r.created_at DESC LIMIT 30`,
  );
  return items.length ? (
    items.map((r) => (
      <div className="review" key={r.id}>
        <strong>
          {"★".repeat(r.rating)} · {r.name}
        </strong>
        <p>{r.body}</p>
      </div>
    ))
  ) : (
    <p className="muted">No reviews yet.</p>
  );
}
async function Gallery({ id }: { id: number }) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products", "product:" + id);
  const items = await rows<{ url: string }>(
    sql`SELECT url FROM product_images WHERE product_id=${id} ORDER BY position OFFSET 1`,
  );
  return (
    <div className="row">
      {items.map((i) => (
        <Image
          key={i.url}
          src={i.url}
          alt="Additional product view"
          width={100}
          height={100}
        />
      ))}
    </div>
  );
}
