import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Nav } from "@/app/components/nav";
import { Prose } from "@/app/components/prose";
import { getPostBySlug } from "@/lib/store";
import { sanitizeBlog } from "@/lib/richtext";
import { stripTags } from "@/lib/legacy";
import { fmtShort } from "@/lib/format";

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPostBySlug((await params).slug);
  if (!post) notFound();
  const mins = Math.max(1, Math.round(stripTags(post.body).split(/\s+/).length / 200));
  return (
    <>
      <header className="pub-head"><div className="shell narrow">
        <Link href="/blog" className="back mono">← All stories</Link>
        <h1 className="post-title">{post.title}</h1>
        {post.excerpt && <p className="lead">{post.excerpt}</p>}
        <div className="meta-row"><span className="chip"><b className="mini-av">{post.author.slice(0, 1).toUpperCase()}</b>{post.author}</span><span className="chip">{fmtShort(post.createdAt)}</span><span className="chip">{mins} min read</span></div>
      </div></header>
      <article className="shell narrow pub-body">
        {post.format === "html" ? <div className="prose" dangerouslySetInnerHTML={{ __html: sanitizeBlog(post.body) }} /> : <Prose text={post.body} />}
        <div className="post-end"><Link href="/blog" className="btn btn-ghost">← More stories</Link><Link href="/apply" className="btn btn-ink">Apply to DELU <span aria-hidden>↗</span></Link></div>
      </article>
    </>
  );
}
export default function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main>
      <Nav dark />
      <Suspense fallback={<header className="pub-head"><div className="shell"><p className="mono">Loading…</p></div></header>}><Article params={params} /></Suspense>
      <footer className="foot shell"><Link href="/" className="logo">DELU<i /></Link><span className="mono">© 2026 DELU</span><Link href="/blog" className="mono">Blog</Link></footer>
    </main>
  );
}
