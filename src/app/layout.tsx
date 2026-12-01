import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "DELU — Internship Programme 2026", template: "%s · DELU" },
  description: "A twelve-week, paid internship for people ready to ask better questions, make meaningful work, and build a career with momentum.",
  openGraph: { title: "DELU — Internship Programme 2026", description: "Be delusional enough to apply.", type: "website" },
};
export const viewport: Viewport = { themeColor: "#120d22" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
