import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Nav } from "../../components/nav";
import { Prose } from "../../components/prose";
import { getPostBySlug } from "@/lib/store";
import { fmtShort } from "@/lib/format";

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPostBySlug((await params).slug);
  if (!post) notFound();
  return (
    <>
      <header className="blog-head post-head"><div className="shell narrow">
        <Link href="/blog" className="mono back">← All stories</Link>
        <h1>{post.title}</h1>
        {post.excerpt && <p>{post.excerpt}</p>}
        <p className="mono meta">{fmtShort(post.createdAt)} · {post.author}</p>
      </div></header>
      <article className="shell narrow post-body"><Prose text={post.body} />
        <div className="post-end"><Link href="/blog" className="btn btn-ghost">← More stories</Link><Link href="/apply" className="btn btn-ink">Apply to DELU <span aria-hidden>↗</span></Link></div>
      </article>
    </>
  );
}
export default function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main>
      <Nav dark solid />
      <Suspense fallback={<p className="empty" style={{ paddingTop: 200 }}>Loading…</p>}><Article params={params} /></Suspense>
      <footer className="foot shell"><Link href="/" className="logo">DELU<i /></Link><span className="mono">© 2026 DELU</span><Link href="/blog" className="mono">Blog</Link></footer>
    </main>
  );
}
