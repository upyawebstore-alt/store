import type { Metadata } from "next";
import Link from "next/link";
import HeaderNav from "@/components/HeaderNav";
import Providers from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Loja", template: "%s · Loja" },
  description: "Loja online.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT">
      <body>
        <Providers>
          <header className="site-header">
            <div className="wrap bar">
              <Link href="/" className="brand">Loja</Link>
              <HeaderNav />
            </div>
          </header>
          <main className="wrap">{children}</main>
          <footer className="wrap foot muted">© {new Date().getFullYear()} Loja</footer>
        </Providers>
      </body>
    </html>
  );
}
