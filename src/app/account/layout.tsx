import { Suspense } from "react";
import { Header, Footer, Skeleton } from "@/components/ui";
import { Nav } from "@/components/nav";
import { requireUser } from "@/lib/auth";
import { logout } from "@/lib/actions";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <Suspense fallback={<Skeleton />}>
        <Area>{children}</Area>
      </Suspense>
      <Footer />
    </>
  );
}
async function Area({ children }: { children: React.ReactNode }) {
  const user = await requireUser("buyer");
  return (
    <div className="area">
      <aside className="sidebar">
        <span className="eyebrow">Account area</span>
        <h3>{user.name}</h3>
        <Nav
          links={[
            { href: "/account", label: "Overview" },
            { href: "/account/orders", label: "My orders" },
            { href: "/account/wishlist", label: "Wishlist" },
          ]}
        />
        <form action={logout}>
          <button className="secondary">Sign out</button>
        </form>
      </aside>
      <main id="main">{children}</main>
    </div>
  );
}
