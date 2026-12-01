import Link from "next/link";
export function Nav({ dark = false, solid = false }: { dark?: boolean; solid?: boolean }) {
  return (
    <header className={`nav ${dark ? "nav-dark" : ""} ${solid ? "nav-solid" : ""}`}>
      <Link href="/" className="logo" aria-label="DELU home">DELU<i /></Link>
      <nav aria-label="Primary">
        <Link href="/#programme">Programme</Link>
        <Link href="/blog">Blog</Link>
        <Link href="/#faq">FAQ</Link>
        <Link href="/apply" className="pill">Apply now <span aria-hidden>↗</span></Link>
      </nav>
    </header>
  );
}
