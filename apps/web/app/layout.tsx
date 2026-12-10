import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kevin Web",
  description: "Personal Creative Hub",
};

const navItems = [
  { href: "/projects", label: "Projects" },
  { href: "/play", label: "Play" },
  { href: "/journal", label: "Journal" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        <header className="border-b border-neutral-200">
          <nav className="mx-auto flex max-w-3xl items-center gap-6 px-6 py-4">
            <Link href="/" className="font-semibold">
              Kevin Web
            </Link>
            <ul className="flex gap-4 text-sm text-neutral-600">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-neutral-900">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
