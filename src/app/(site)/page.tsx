import Link from "next/link";
import { Suspense } from "react";
import { Cohort } from "@/app/components/cohort";
import { Nav } from "@/app/components/nav";
import { Graphic } from "@/app/components/graphic";
import { Reveal } from "@/app/components/reveal";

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
const d = (i: number) => ({ animationDelay: `${i * 110}ms` });

export default function Home() {
  return (
    <main>
      <Nav dark />
      <section className="hero">
        <div className="shell hero-grid">
          <div>
            <p className="mono tag w" style={d(0)}><b /> Applications open — 2026 cohort</p>
            <h1>
              <span className="w" style={d(1)}>Be</span> <span className="w" style={d(2)}><em>delusional</em></span>
              <br /><span className="w" style={d(3)}>enough</span> <span className="w" style={d(4)}>to</span> <span className="w hl" style={d(5)}>start.</span>
            </h1>
            <div className="hero-foot w" style={d(7)}>
              <p>A twelve-week, paid internship for people ready to ask better questions, make meaningful work, and build a career with momentum.</p>
              <Link href="/apply" className="btn btn-lime shine">Apply for 2026 <span aria-hidden>↗</span></Link>
            </div>
          </div>
          <div className="hero-art"><Graphic slot="hero" /></div>
        </div>
        <div className="marquee" aria-hidden>
          <div>{[...words, ...words, ...words].map((w, i) => <span key={i}>{w} <i>✦</i></span>)}</div>
        </div>
      </section>

      <Suspense fallback={null}><Cohort /></Suspense>

      <section className="statement shell">
        <Reveal>
          <p className="mono">01 — The DELU difference</p>
          <h2>You&apos;re not here to watch from the edges. <em>You&apos;re here to ship.</em></h2>
        </Reveal>
        <Reveal delay={150}><p className="lede">Work beside people who take your ideas seriously. Leave with a body of work, a community, and a clearer sense of where you&apos;re headed.</p></Reveal>
      </section>

      <section className="shell programme" id="programme">
        <Reveal><p className="mono">02 — What to expect</p></Reveal>
        <div className="cards">
          {pillars.map(([t, dsc], i) => (
            <Reveal key={t} delay={i * 130}>
              <article className={`card c${i}`}><span className="mono">0{i + 1}</span><h3>{t}</h3><p>{dsc}</p></article>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <dl className="stats">
            <div><dt>12</dt><dd>weeks of purposeful work</dd></div>
            <div><dt>1:1</dt><dd>dedicated mentor</dd></div>
            <div><dt>100%</dt><dd>hands-on experience</dd></div>
          </dl>
        </Reveal>
      </section>

      <section className="shell faq" id="faq">
        <Reveal><h2>Good <em>questions.</em></h2></Reveal>
        <Reveal delay={120}><div>{faq.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden>+</span></summary><p>{a}</p></details>)}</div></Reveal>
      </section>

      <section className="cta">
        <div className="shell">
          <Reveal><h2>Come build<br />something <em>bold.</em></h2></Reveal>
          <Reveal delay={150}><Link href="/apply" className="btn btn-lime shine">Start your application <span aria-hidden>↗</span></Link></Reveal>
        </div>
      </section>

      <footer className="foot shell">
        <Link href="/" className="logo">DELU<i /></Link>
        <span className="mono">© 2026 DELU</span>
        <span className="foot-links"><Link href="/blog" className="mono">Blog</Link><Link href="/terms" className="mono">Terms</Link><Link href="/privacy" className="mono">Privacy</Link><Link href="/cookies" className="mono">Cookies</Link></span>
      </footer>
    </main>
  );
}
