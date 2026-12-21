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
  const user = await requireUser("admin");
  return (
    <div className="area">
      <aside className="sidebar">
        <span className="eyebrow">Admin area</span>
        <h3>{user.name}</h3>
        <Nav
          links={[
            { href: "/admin", label: "Overview" },
            { href: "/admin/vendors", label: "Vendors" },
            { href: "/admin/reports", label: "Reports" },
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
