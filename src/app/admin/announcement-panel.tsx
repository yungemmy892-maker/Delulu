"use client";
import { FormEvent, useEffect, useState } from "react";
import { api } from "./api";
import { fmtDate } from "@/lib/format";

type S = { show: boolean; headline: string; deadline: string; startDate: string; note: string };
const EMPTY: S = { show: true, headline: "", deadline: "", startDate: "", note: "" };
const has = (s: S) => !!(s.headline || s.deadline || s.startDate);

export function Announcement() {
  const [s, setS] = useState<S | null>(null);
  const [saved, setSaved] = useState<S | null>(null);
  const [mode, setMode] = useState<"view" | "edit">("edit");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    api<{ settings: S }>("/api/admin/settings").then((r) => {
      const v = r.data.settings, exists = has(v);
      setS(exists ? v : { ...EMPTY }); setSaved(exists ? v : null); setMode(exists ? "view" : "edit");
    });
  }, []);
  if (!s) return <p className="empty">Loading…</p>;
  const set = (k: keyof S, v: string | boolean) => setS({ ...s, [k]: v });

  async function persist(next: S, done: string) {
    setErr(""); setMsg("");
    const r = await api<{ settings: S }>("/api/admin/settings", "PUT", next);
    if (!r.ok) return setErr("Couldn't save. Please try again.");
    setS(r.data.settings); setSaved(r.data.settings); setMode("view"); setMsg(done);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!has(s!)) return setErr("Add a headline or at least one date.");
    persist(s!, s!.show ? "Saved — it's live on the homepage." : "Saved — it's hidden from the website.");
  }
  async function remove() {
    if (!confirm("Delete this announcement? It will be removed from the website.")) return;
    const r = await api("/api/admin/settings", "DELETE");
    if (!r.ok) return setErr("Couldn't delete. Please try again.");
    setS({ ...EMPTY }); setSaved(null); setMode("edit"); setMsg("Announcement deleted and removed from the website.");
  }

  if (mode === "view" && saved) return (
    <div className={`ann ${saved.show ? "" : "off"}`}>
      <div className="ann-top">
        <span className={`pill-state ${saved.show ? "on" : ""}`}>{saved.show ? "Live on the website" : "Hidden from the website"}</span>
        <div className="ann-actions">
          <button className="btn btn-ghost" onClick={() => { setS(saved); setMode("edit"); setMsg(""); }}>Edit</button>
          <button className="btn btn-ghost" onClick={() => persist({ ...saved, show: !saved.show }, saved.show ? "Hidden from the website." : "Live on the homepage again.")}>{saved.show ? "Hide" : "Show"}</button>
          <button className="btn btn-danger" onClick={remove}>Delete</button>
        </div>
      </div>
      <div className="ann-preview" aria-label="Preview of the homepage banner">
        <div><span className="mono">Next cohort</span><strong>{saved.headline || "Applications open"}</strong>{saved.note && <small>{saved.note}</small>}</div>
        <div><span className="mono">Applications close</span><strong>{saved.deadline ? fmtDate(saved.deadline) : "—"}</strong></div>
        <div><span className="mono">Programme starts</span><strong>{saved.startDate ? fmtDate(saved.startDate) : "—"}</strong></div>
      </div>
      {msg && <p className="fine" role="status">{msg}</p>}{err && <p className="err" role="alert">{err}</p>}
    </div>
  );

  return (
    <form className="panel" onSubmit={submit}>
      <h2>{saved ? "Edit announcement" : "Post an announcement"}</h2>
      <p className="fine">Shows as a dated banner on the homepage, right under the hero.</p>
      <label className="check-row"><input type="checkbox" checked={s.show} onChange={(e) => set("show", e.target.checked)} /> Show on the website</label>
      <label>Headline<input value={s.headline} onChange={(e) => set("headline", e.target.value)} placeholder="Summer 2027 cohort" maxLength={80} /></label>
      <div className="row">
        <label>Applications close<input type="date" value={s.deadline} onChange={(e) => set("deadline", e.target.value)} /></label>
        <label>Programme starts<input type="date" value={s.startDate} onChange={(e) => set("startDate", e.target.value)} /></label>
      </div>
      <label>Note <small>optional</small><input value={s.note} onChange={(e) => set("note", e.target.value)} placeholder="Twelve weeks · Lagos & remote" maxLength={160} /></label>
      {msg && <p className="fine" role="status">{msg}</p>}{err && <p className="err" role="alert">{err}</p>}
      <div className="actions">
        <button className="btn btn-ink">{saved ? "Save changes" : "Post announcement"}</button>
        {saved && <button type="button" className="btn btn-ghost" onClick={() => { setS(saved); setMode("view"); setErr(""); }}>Cancel</button>}
      </div>
    </form>
  );
}
