import Link from "next/link";
import "@/app/(site)/site.css";

/** Shared full-screen status layout (404, errors, offline). Self-contained so it works even when other layouts fail. */
export function StatusPage({ code, title, text, children, note }: { code: React.ReactNode; title: React.ReactNode; text: string; children?: React.ReactNode; note?: string }) {
  return (
    <div className="site">
      <main className="status">
        <Link href="/" className="logo status-logo">DELU<i /></Link>
        <div className="status-orbs" aria-hidden><span className="s1" /><span className="s2" /><span className="s3" /></div>
        <div className="status-body">
          <div className="status-code" aria-hidden>{code}</div>
          <h1>{title}</h1><p>{text}</p>
          <div className="status-actions">{children}</div>
          {note && <p className="status-note mono">{note}</p>}
        </div>
        <p className="status-foot mono">DELU · Be a little delusional ✦</p>
      </main>
    </div>
  );
}
export const WifiOff = () => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 24c14-12 38-12 52 0M16 34c9-7 23-7 32 0M26 44c4-3 8-3 12 0" /><circle cx="32" cy="53" r="2.5" fill="currentColor" /><path d="M10 8l44 48" stroke="#cbff4d" /></svg>
);
