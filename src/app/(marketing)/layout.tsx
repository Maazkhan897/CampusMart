import { Header, Footer } from "@/components/ui";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="container">
        {children}
      </main>
      <Footer />
    </>
  );
}
