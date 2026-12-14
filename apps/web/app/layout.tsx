import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hi Kevin",
  description: "Personal Creative Hub",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      {/* Browser extensions may inject body attributes before React hydrates. */}
      <body suppressHydrationWarning className="min-h-screen bg-white text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
