import Link from "next/link";
import { notFound } from "next/navigation";
const articles = {
  "orders/reservations": {
    title: "How to reserve a product",
    body: "Open a product, choose the quantity and select Reserve. Sign in with a buyer account. Your reserved order appears under My account.",
  },
  "orders/refunds": {
    title: "Refunds and cancellations",
    body: "Contact the vendor before pickup if your plans change. Vendors can cancel an active reservation and automatically restore stock. Payments are handled directly by campus vendors.",
  },
  "accounts/register": {
    title: "Create your account",
    body: "Register using your email and a password. Choose buyer to shop or vendor to apply to sell.",
  },
  "vendors/publishing": {
    title: "Publish your products",
    body: "Approved vendors can add products with photos, stock and a price. Published listings appear in the catalogue.",
  },
};
export function generateStaticParams() {
  return [
    { slug: [] },
    ...Object.keys(articles).map((k) => ({ slug: k.split("/") })),
  ];
}
export const metadata = { title: "Help centre" };
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  if (!slug?.length)
    return (
      <>
        <h1 className="page-title">How can we help?</h1>
        <p className="muted">Find answers to common CampusMart questions.</p>
        {Object.entries(articles).map(([key, item]) => (
          <div className="panel" key={key}>
            <Link href={"/help/" + key}>
              <h2>{item.title} ?</h2>
            </Link>
          </div>
        ))}
      </>
    );
  const article = articles[slug.join("/") as keyof typeof articles];
  if (!article) notFound();
  return (
    <>
      <Link href="/help">← Help centre</Link>
      <article className="panel">
        <h1>{article.title}</h1>
        <p>{article.body}</p>
      </article>
    </>
  );
}
