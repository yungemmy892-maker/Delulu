"use client";
import { useEffect, useState } from "react";
import { api } from "./api";
import { fmtDate } from "@/lib/format";

type Tab = "Overview" | "Applications" | "Blog" | "Emails" | "Payments" | "Announcement" | "Team";
type O = {
  counts: { total: number; new: number; shortlisted: number; published: number; drafts: number; admins: number };
  recent: { id: string; name: string; email: string; createdAt: string; status: string }[];
  settings: { show: boolean; headline: string; deadline: string; startDate: string; note: string };
  activity: { id: string; type: "application" | "admin" | "login" | "payment"; title: string; detail: string; createdAt: string }[];
};
const ICON = { application: "✎", admin: "★", login: "⌁", payment: "✓" } as const;
const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 6e4)); return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };

export function Overview({ name, onGo, live: online }: { name: string; onGo: (t: Tab) => void; live: number | null }) {
  const [o, setO] = useState<O | null>(null);
  const [hi, setHi] = useState("Welcome");
  useEffect(() => { const h = new Date().getHours(); setHi(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"); api<O>("/api/admin/overview").then((r) => r.ok && setO(r.data)); }, []);
  if (!o) return <p className="empty">Loading your dashboard…</p>;
  const { counts: c, settings: s } = o;
  const live = s.show && (s.headline || s.deadline || s.startDate);

  return (
    <div className="ov">
      <section className="ov-hero">
        <div>
          <p className="mono">{hi}</p>
          <h2>{name.split(" ")[0]}, here&apos;s your day.</h2>
          <p>{c.new > 0 ? <><b>{c.new} new application{c.new > 1 ? "s" : ""}</b> waiting for your review.</> : "You're all caught up — nothing needs review right now."}</p>
          <p className="live-line"><i /> <b>{online ?? "–"}</b> {online === 1 ? "person is" : "people are"} on the website right now</p>
        </div>
        <button className="btn btn-lime" onClick={() => onGo(c.new > 0 ? "Applications" : "Blog")}>{c.new > 0 ? "Review applications" : "Write a post"} <span aria-hidden>↗</span></button>
      </section>
      <div className="stat-row">
        <button className="stat hot" onClick={() => onGo("Applications")}><i className="s-ico">✎</i><span>To review</span><b>{c.new}</b><small>new applications</small></button>
        <button className="stat" onClick={() => onGo("Applications")}><i className="s-ico">▤</i><span>Applications</span><b>{c.total}</b><small>{c.shortlisted} shortlisted</small></button>
        <button className="stat" onClick={() => onGo("Blog")}><i className="s-ico">❝</i><span>Blog posts</span><b>{c.published}</b><small>{c.drafts} draft{c.drafts === 1 ? "" : "s"}</small></button>
        <button className="stat" onClick={() => onGo("Team")}><i className="s-ico">★</i><span>Admins</span><b>{c.admins}</b><small>with access</small></button>
      </div>

      <div className="ov-grid">
        <section className="box">
          <div className="box-head"><h2>Latest applications</h2><button onClick={() => onGo("Applications")}>View all →</button></div>
          {o.recent.length === 0 ? <p className="empty">Applications will appear here as they arrive.</p> : o.recent.map((a) => (
            <div className="mini-row" key={a.id}><span className="av">{a.name.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span><div><strong>{a.name}</strong><small>{a.email}</small></div><span className={`st ${a.status}`}>{a.status}</span><time>{ago(a.createdAt)}</time></div>
          ))}
        </section>

        <div className="ov-side">
          <section className="box">
            <div className="box-head"><h2>Website announcement</h2><span className={`pill-state ${live ? "on" : ""}`}>{live ? "Live" : "Hidden"}</span></div>
            {live ? <dl className="mini-dl"><div><dt>Headline</dt><dd>{s.headline || "—"}</dd></div><div><dt>Applications close</dt><dd>{s.deadline ? fmtDate(s.deadline) : "—"}</dd></div><div><dt>Programme starts</dt><dd>{s.startDate ? fmtDate(s.startDate) : "—"}</dd></div></dl>
              : <p className="fine">No cohort dates are showing on the homepage.</p>}
            <button className="btn btn-ghost" onClick={() => onGo("Announcement")}>{live ? "Edit announcement" : "Set it up"}</button>
          </section>

          <section className="box">
            <div className="box-head"><h2>Quick actions</h2></div>
            <div className="quick">
              <button onClick={() => onGo("Blog")}>✎ Write a blog post</button>
              <button onClick={() => onGo("Announcement")}>◷ Update cohort dates</button>
              <button onClick={() => onGo("Team")}>★ Add an admin</button>
              <a href="/api/admin/applications?format=csv">↓ Export applications</a>
            </div>
          </section>
        </div>

        <section className="box wide-box">
          <div className="box-head"><h2>Recent activity</h2><small className="fine">New applications, new admins and sign-ins</small></div>
          {o.activity.length === 0 ? <p className="empty">Nothing yet.</p> : (
            <ul className="feed">{o.activity.map((n) => (
              <li key={n.id}><span className={`n-ico ${n.type}`}>{ICON[n.type]}</span><div><strong>{n.title}</strong><small>{n.detail}</small></div><time>{ago(n.createdAt)}</time></li>
            ))}</ul>
          )}
        </section>
      </div>
    </div>
  );
}
