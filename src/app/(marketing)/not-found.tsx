import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container">
      <h1>Page not found</h1>
      <p>This resource is unavailable or you do not have access.</p>
      <Link className="btn" href="/products">
        Explore marketplace
      </Link>
    </div>
  );
}
