import Link from "next/link";
import { Nav } from "./nav";
import { LEGAL } from "@/lib/legal";

const mins = (t: string) => Math.max(1, Math.round(t.split(/\s+/).length / 200));
export function LegalDoc({ doc }: { doc: keyof typeof LEGAL }) {
  const d = LEGAL[doc], words = d.sections.map((s) => s.join(" ")).join(" ");
  return (
    <main>
      <Nav dark />
      <header className="pub-head"><div className="shell">
        <p className="mono tag"><b /> Legal</p>
        <h1>{d.title}</h1><p className="lead">{d.intro}</p>
        <div className="meta-row"><span className="chip">Updated {d.updated}</span><span className="chip">{mins(words)} min read</span></div>
      </div></header>
      <div className="shell pub-body legal-grid">
        <nav className="toc" aria-label="On this page"><p className="mono">On this page</p>{d.sections.map(([h], i) => <a key={h} href={`#s${i + 1}`}><b>{String(i + 1).padStart(2, "0")}</b>{h.replace(/^\d+\.\s*/, "")}</a>)}</nav>
        <article>
          <aside className="short"><h2>The short version</h2><ul>{d.short.map((x) => <li key={x}>{x}</li>)}</ul></aside>
          {d.sections.map(([h, t], i) => <section key={h} id={`s${i + 1}`} className="doc-card"><span className="no">{String(i + 1).padStart(2, "0")}</span><h2>{h.replace(/^\d+\.\s*/, "")}</h2><p>{t}</p></section>)}
          <div className="doc-end">
            <p className="mono">Read next</p>
            <div>{(["terms", "privacy", "cookies"] as const).filter((k) => k !== doc).map((k) => <Link key={k} href={`/${k}`} className="btn btn-ghost">{LEGAL[k].title}</Link>)}<Link href="/apply" className="btn btn-ink">Apply <span aria-hidden>↗</span></Link></div>
          </div>
        </article>
      </div>
      <footer className="foot shell"><Link href="/" className="logo">DELU<i /></Link><span className="mono">© 2026 DELU</span><span className="foot-links"><Link href="/terms" className="mono">Terms</Link><Link href="/privacy" className="mono">Privacy</Link><Link href="/cookies" className="mono">Cookies</Link></span></footer>
    </main>
  );
}
