import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import Logo from "@/components/Logo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin | Naijaflix", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  return (
    <div className="admin">
      <header className="admin-top">
        <Logo />
        <nav aria-label="Admin">
          <a href="/admin">Overview</a>
          <a href="/admin/films">Films</a>
          <a href="/admin/inbox">Inbox</a>
          <a href="/admin/reels">Reels</a>
          <a href="/" target="_blank" rel="noopener">View site ↗</a>
        </nav>
        <span className="muted admin-who">{email}</span>
      </header>
      <main className="admin-main">{children}</main>
    </div>
  );
}
