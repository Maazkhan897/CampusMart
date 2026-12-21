export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth">
      <div className="auth-card">{children}</div>
    </main>
  );
}
