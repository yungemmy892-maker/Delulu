import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Serif, Geist_Mono } from "next/font/google";
import "./globals.css";

const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-sans", axes: ["opsz", "wdth"] });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-serif" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono" });

export const metadata: Metadata = {
  title: { default: "DELU — Internship Programme 2026", template: "%s · DELU" },
  description: "A twelve-week, paid internship for people ready to ask better questions, make meaningful work, and build a career with momentum.",
  openGraph: { title: "DELU — Internship Programme 2026", description: "Be delusional enough to apply.", type: "website" },
};
export const viewport: Viewport = { themeColor: "#120d22" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
