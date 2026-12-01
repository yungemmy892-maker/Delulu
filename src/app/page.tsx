import Link from "next/link";
import { Suspense } from "react";
import { Cohort } from "./components/cohort";
import { Nav } from "./components/nav";

const words = ["Ask better questions", "Make meaningful work", "Build real momentum", "Be a little delusional"];
const pillars = [
  ["Do the real work", "Take ownership of a live brief. What you make has a home beyond your portfolio."],
  ["Learn in public", "Workshops, critiques and honest conversations that sharpen your point of view."],
  ["Grow your circle", "Collaborators and mentors who keep opening doors long after week twelve."],
];
const faq = [
  ["Who should apply?", "Anyone ready to do serious work and learn fast. Tell us what you want to make — that matters more than your CV."],
  ["Where is it based?", "Lagos and remote. Details are shared with every applicant."],
  ["Is it paid?", "Yes. It is a twelve-week, paid programme."],
  ["What happens after I apply?", "We read every application and reply by email. You'll hear from us either way."],
];

export default function Home() {
  return (
    <main>
      <Nav dark />
      <section className="hero">
        <div className="shell">
          <p className="mono tag"><b /> Applications open — 2026 cohort</p>
          <h1>
            <span>Be</span> <em>delusional</em>
            <br />enough to <span className="hl">start.</span>
          </h1>
          <div className="hero-foot">
            <p>A twelve-week, paid internship for people ready to ask better questions, make meaningful work, and build a career with momentum.</p>
            <Link href="/apply" className="btn btn-lime">Apply for 2026 <span aria-hidden>↗</span></Link>
          </div>
        </div>
        <div className="marquee" aria-hidden>
          <div>{[...words, ...words, ...words].map((w, i) => <span key={i}>{w} <i>✦</i></span>)}</div>
        </div>
      </section>

      <Suspense fallback={null}><Cohort /></Suspense>

      <section className="statement shell">
        <p className="mono">01 — The DELU difference</p>
        <h2>You&apos;re not here to watch from the edges. <em>You&apos;re here to ship.</em></h2>
        <p className="lede">Work beside people who take your ideas seriously. Leave with a body of work, a community, and a clearer sense of where you&apos;re headed.</p>
      </section>

      <section className="shell programme" id="programme">
        <p className="mono">02 — What to expect</p>
        <div className="cards">
          {pillars.map(([t, d], i) => (
            <article key={t} className={`card c${i}`}>
              <span className="mono">0{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <dl className="stats">
          <div><dt>12</dt><dd>weeks of purposeful work</dd></div>
          <div><dt>1:1</dt><dd>dedicated mentor</dd></div>
          <div><dt>100%</dt><dd>hands-on experience</dd></div>
        </dl>
      </section>

      <section className="shell faq" id="faq">
        <h2>Good <em>questions.</em></h2>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}><summary>{q}<span aria-hidden>+</span></summary><p>{a}</p></details>
          ))}
        </div>
      </section>

      <section className="cta">
        <div className="shell">
          <h2>Come build<br />something <em>bold.</em></h2>
          <Link href="/apply" className="btn btn-lime">Start your application <span aria-hidden>↗</span></Link>
        </div>
      </section>

      <footer className="foot shell">
        <Link href="/" className="logo">DELU<i /></Link>
        <span className="mono">© 2026 DELU</span>
        <span className="foot-links"><Link href="/blog" className="mono">Blog</Link><Link href="/admin" className="mono">Admin</Link></span>
      </footer>
    </main>
  );
}
