import Link from "next/link";
import { Suspense } from "react";
import { Nav } from "@/app/components/nav";
import { listPosts } from "@/lib/store";
import { fmtShort } from "@/lib/format";
import { stripTags } from "@/lib/legacy";

export const metadata = { title: "Blog", description: "Stories, updates and ideas from DELU." };
const mins = (t: string) => Math.max(1, Math.round(stripTags(t).split(/\s+/).length / 200));

async function List() {
  const posts = await listPosts(true);
  if (!posts.length) return <p className="empty-state">Nothing published yet — check back soon.</p>;
  return (
    <>
      <div className="section-row"><h2 className="mono">Latest stories</h2><span className="mono">{posts.length} {posts.length === 1 ? "story" : "stories"}</span></div>
      <div className="posts">
        {posts.map((p, i) => (
          <Link key={p.id} href={`/blog/${p.slug}`} className={`post-card ${i === 0 ? "feature" : ""}`}>
            <span className="mono">{fmtShort(p.createdAt)} · {mins(p.body)} min read</span>
            <h2>{p.title}</h2>
            {p.excerpt && <p>{p.excerpt}</p>}
            <span className="more">Read story <i aria-hidden>↗</i></span>
          </Link>
        ))}
      </div>
    </>
  );
}
export default function BlogPage() {
  return (
    <main>
      <Nav dark />
      <header className="pub-head"><div className="shell">
        <p className="mono tag"><b /> The DELU blog</p>
        <h1>Stories &amp; <em>updates.</em></h1>
        <p className="lead">News from the programme, lessons from our interns, and the thinking behind the work.</p>
      </div></header>
      <section className="shell pub-body"><Suspense fallback={<p className="empty-state">Loading…</p>}><List /></Suspense></section>
      <footer className="foot shell"><Link href="/" className="logo">DELU<i /></Link><span className="mono">© 2026 DELU</span><Link href="/apply" className="mono">Apply ↗</Link></footer>
    </main>
  );
}
