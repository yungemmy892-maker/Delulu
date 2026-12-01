"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { RichEditor } from "./rich-editor";
import { legacyToHtml } from "@/lib/legacy";

type Post = { id: string; slug: string; title: string; excerpt: string; body: string; published: boolean; createdAt: string; format?: "html" };

function Editor({ post, onDone }: { post: Partial<Post>; onDone: () => void }) {
  const [title, setTitle] = useState(post.title || "");
  const [excerpt, setExcerpt] = useState(post.excerpt || "");
  const [body, setBody] = useState(post.body ? (post.format === "html" ? post.body : legacyToHtml(post.body)) : "");
  const [msg, setMsg] = useState("");
  const [preview, setPreview] = useState(false);
  async function save(published: boolean) {
    if (!title.trim()) return setMsg("Add a title first.");
    const { ok, data } = await api("/api/admin/posts", "POST", { id: post.id, title, excerpt, body, published });
    if (ok) onDone(); else setMsg(data.message || "Couldn't save. Make sure the post has some content.");
  }
  return (
    <div className="panel wide">
      <h2>{post.id ? "Edit post" : "New post"}</h2>
      <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} /></label>
      <label>Short summary <small>shown on the blog list — leave empty to use the start of the post</small><input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={240} /></label>
      <div className="editor-mode"><button type="button" className={!preview ? "on" : ""} onClick={() => setPreview(false)}>Write</button><button type="button" className={preview ? "on" : ""} onClick={() => setPreview(true)}>Preview</button></div>
      {preview ? <article className="post-preview"><p className="mono">BLOG PREVIEW</p><h1>{title || "Your post title"}</h1>{excerpt && <p className="preview-lede">{excerpt}</p>}<div className="prose" dangerouslySetInnerHTML={{ __html: body || "<p>Start writing to preview your post here.</p>" }} /></article> : <RichEditor key={post.id || "new"} value={body} onChange={setBody} />}
      {msg && <p className="err" role="alert">{msg}</p>}
      <div className="actions">
        <button className="btn btn-ink" onClick={() => save(true)}>{post.id && post.published ? "Update" : "Publish"}</button>
        <button className="btn btn-ghost" onClick={() => save(false)}>Save as draft</button>
        <button className="btn btn-ghost" onClick={onDone}>Cancel</button>
      </div>
    </div>
  );
}

export function Posts() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [edit, setEdit] = useState<Partial<Post> | null>(null);
  const load = useCallback(async () => setPosts((await api<{ posts: Post[] }>("/api/admin/posts")).data.posts || []), []);
  useEffect(() => { load(); }, [load]);
  async function remove(p: Post) { if (confirm(`Delete “${p.title}”?`)) { await api(`/api/admin/posts?id=${p.id}`, "DELETE"); load(); } }
  if (edit) return <Editor post={edit} onDone={() => { setEdit(null); load(); }} />;
  return (
    <div>
      <div className="toolbar"><button className="btn btn-ink" onClick={() => setEdit({ published: true })}>+ New post</button></div>
      <div className="list">
        {posts === null ? <p className="empty">Loading…</p> : posts.length === 0 ? <p className="empty">No posts yet. Write your first one.</p> : posts.map((p) => (
          <article key={p.id}><div className="row post-row">
            <div><strong>{p.title}</strong><small>{new Date(p.createdAt).toLocaleDateString("en-GB")}</small></div>
            <span className={`st ${p.published ? "shortlisted" : ""}`}>{p.published ? "Published" : "Draft"}</span>
            <div className="actions">{p.published && <a className="btn btn-ghost" href={`/blog/${p.slug}`} target="_blank">View</a>}<button className="btn btn-ghost" onClick={() => setEdit(p)}>Edit</button><button className="btn btn-ghost" onClick={() => remove(p)}>Delete</button></div>
          </div></article>
        ))}
      </div>
    </div>
  );
}
