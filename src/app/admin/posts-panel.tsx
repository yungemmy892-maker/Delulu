"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import { Prose } from "../components/prose";

type Post = { id: string; slug: string; title: string; excerpt: string; body: string; published: boolean; createdAt: string };
const SWATCHES = ["#6b3cff", "#120d22", "#c4264b", "#0f8a5f", "#d97706", "#6f6a80"];

function Editor({ post, onDone }: { post: Partial<Post>; onDone: () => void }) {
  const [title, setTitle] = useState(post.title || "");
  const [excerpt, setExcerpt] = useState(post.excerpt || "");
  const [body, setBody] = useState(post.body || "");
  const [preview, setPreview] = useState(false);
  const [color, setColor] = useState("#6b3cff");
  const [msg, setMsg] = useState("");
  const ta = useRef<HTMLTextAreaElement>(null);

  function edit(make: (sel: string) => string) {
    const el = ta.current; if (!el) return;
    const a = el.selectionStart, b = el.selectionEnd, text = make(body.slice(a, b));
    setBody(body.slice(0, a) + text + body.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a, a + text.length); });
  }
  const wrap = (l: string, r = l) => edit((s) => `${l}${s || "text"}${r}`);
  const lines = (p: string) => edit((s) => (s || "Text").split("\n").map((x) => p + x).join("\n"));
  const paint = (c: string) => wrap(`[[${c}|`, "]]");
  const link = () => { const u = prompt("Link address (https://…)"); if (u && /^https?:\/\//.test(u)) edit((s) => `[${s || "link"}](${u})`); };
  const keep = (e: React.MouseEvent) => e.preventDefault(); // keep the text selection when clicking tools

  async function save(published: boolean) {
    if (!title.trim() || !body.trim()) return setMsg("Add a title and some content first.");
    const { ok, data } = await api("/api/admin/posts", "POST", { id: post.id, title, excerpt, body, published });
    ok ? onDone() : setMsg(data.message || "Couldn't save.");
  }

  return (
    <div className="panel wide">
      <h2>{post.id ? "Edit post" : "New post"}</h2>
      <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} /></label>
      <label>Short summary <small>shown on the blog list</small><input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={240} /></label>
      <div className="editor">
        <div className="tools" role="toolbar" aria-label="Formatting">
          <button type="button" onMouseDown={keep} onClick={() => lines("## ")} title="Heading">H2</button>
          <button type="button" onMouseDown={keep} onClick={() => lines("### ")} title="Subheading">H3</button>
          <button type="button" onMouseDown={keep} onClick={() => wrap("**")} title="Bold"><b>B</b></button>
          <button type="button" onMouseDown={keep} onClick={() => wrap("_")} title="Italic"><i>I</i></button>
          <button type="button" onMouseDown={keep} onClick={() => lines("> ")} title="Quote">❝</button>
          <button type="button" onMouseDown={keep} onClick={() => lines("- ")} title="List">• List</button>
          <button type="button" onMouseDown={keep} onClick={link} title="Link">Link</button>
          <span className="sep" />
          <select aria-label="Font" value="" onMouseDown={keep} onChange={(e) => e.target.value && wrap(`[[${e.target.value}|`, "]]")}>
            <option value="">Font…</option><option value="sans">Sans</option><option value="serif">Serif</option><option value="mono">Mono</option>
          </select>
          <span className="sep" />
          {SWATCHES.map((c) => <button key={c} type="button" className="sw" style={{ background: c }} onMouseDown={keep} onClick={() => paint(c)} aria-label={`Colour ${c}`} />)}
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Custom colour" />
          <button type="button" onMouseDown={keep} onClick={() => paint(color)}>Apply</button>
          <span className="grow" />
          <button type="button" className={preview ? "on" : ""} onClick={() => setPreview(!preview)}>{preview ? "Edit" : "Preview"}</button>
        </div>
        {preview ? <div className="preview"><h1>{title || "Untitled"}</h1><Prose text={body || "Nothing to preview yet."} /></div>
          : <textarea ref={ta} value={body} onChange={(e) => setBody(e.target.value)} rows={18} placeholder={"Write your post…\n\nSelect text, then use the tools above to add headings, colours and fonts."} aria-label="Post content" />}
      </div>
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
