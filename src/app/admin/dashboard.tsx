"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import "./admin-ui.css";

type Status = "new" | "reviewing" | "shortlisted" | "declined";
type App = { id: string; firstName: string; lastName: string; email: string; motivation: string; portfolio: string; status: Status; emailed: boolean; createdAt: string };
const STATUSES: Status[] = ["new", "reviewing", "shortlisted", "declined"];

export function Applications() {
  const router = useRouter();
  const [apps, setApps] = useState<App[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/admin/applications").then(async (r) => {
      if (r.status === 401) return router.refresh();
      setApps((await r.json()).applications);
    }).catch(() => setErr("Couldn't load applications."));
  }, [router]);

  const shown = useMemo(() => (apps || []).filter((a) =>
    (filter === "all" || a.status === filter) &&
    `${a.firstName} ${a.lastName} ${a.email}`.toLowerCase().includes(q.toLowerCase())), [apps, q, filter]);
  const count = (s: Status) => (apps || []).filter((a) => a.status === s).length;

  async function setStatus(id: string, status: Status) {
    const prev = apps;
    setApps((p) => p && p.map((a) => (a.id === id ? { ...a, status } : a)));
    const r = await fetch("/api/admin/applications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (!r.ok) { setApps(prev); setErr("Couldn't update status."); }
  }

  return (
    <>
      <div className="toolbar">
        <input placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search applications" />
        <a className="btn btn-ghost" href="/api/admin/applications?format=csv">Export CSV ↓</a>
        <div className="chips">
          {(["all", ...STATUSES] as const).map((s) => <button key={s} className={filter === s ? "on" : ""} onClick={() => setFilter(s)}>{s} <span className="cnt">{apps ? (s === "all" ? apps.length : count(s)) : "·"}</span></button>)}
        </div>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="list">
        {apps === null ? <p className="empty">Loading…</p> : shown.length === 0 ? <p className="empty">{apps.length ? "No matches." : "Applications will appear here as they arrive."}</p> :
          shown.map((a) => (
            <article key={a.id} className={open === a.id ? "open" : ""}>
              <div className="row" onClick={() => setOpen(open === a.id ? null : a.id)}>
                <span className="av">{a.firstName[0]}{a.lastName[0]}</span>
                <div><strong>{a.firstName} {a.lastName}</strong><small>{a.email}</small></div>
                <time>{new Date(a.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</time>
                <select value={a.status} className={`st ${a.status}`} onClick={(e) => e.stopPropagation()} onChange={(e) => setStatus(a.id, e.target.value as Status)} aria-label={`Status for ${a.firstName}`}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              {open === a.id && <div className="detail"><p>{a.motivation}</p>{a.portfolio && <a href={a.portfolio} target="_blank" rel="noopener noreferrer">{a.portfolio} ↗</a>}</div>}
            </article>
          ))}
      </div>
    </>
  );
}

import { Bell } from "./notifications";
import { Overview } from "./overview";
import { Posts } from "./posts-panel";
import { Announcement } from "./announcement-panel";
import { Team } from "./team-panel";

const TABS = ["Overview", "Applications", "Blog", "Announcement", "Team"] as const;
type Tab = (typeof TABS)[number];
const DESC: Record<Tab, string> = {
  Overview: "Everything that needs your attention, in one place.",
  Applications: "Review applicants, update their status and export the list.",
  Blog: "Write and publish stories for the website.",
  Announcement: "Set the cohort dates shown on the homepage.",
  Team: "Manage who can sign in, and see where they signed in from.",
};

export function Dashboard({ name }: { name: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Overview");
  const [menu, setMenu] = useState(false);
  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); router.refresh(); }
  const go = (t: Tab) => { setTab(t); setMenu(false); };
  const links = TABS.map((t) => <button key={t} className={tab === t ? "on" : ""} aria-current={tab === t ? "page" : undefined} onClick={() => go(t)}>{t}</button>);

  return (
    <div className="adm">
      <header className="topbar">
        <button className="icon-btn burger" onClick={() => setMenu(true)} aria-label="Open menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
        <div className="logo">DELU<i /></div>
        <nav className="top-nav" aria-label="Admin">{links}</nav>
        <div className="top-right">
          <Bell />
          <span className="me"><b className="av">{name.slice(0, 1).toUpperCase()}</b><span>{name}</span></span>
          <button className="btn btn-ghost top-out" onClick={logout}>Sign out</button>
        </div>
      </header>

      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
      <aside className={`drawer ${menu ? "open" : ""}`} aria-hidden={!menu}>
        <div className="drawer-head"><div className="logo">DELU<i /></div><button className="icon-btn" onClick={() => setMenu(false)} aria-label="Close menu">✕</button></div>
        <p className="mono">Signed in as {name}</p>
        <nav aria-label="Admin menu">{links}</nav>
        <div className="drawer-foot"><a href="/" target="_blank" className="btn btn-ghost">View site ↗</a><button className="btn btn-ink" onClick={logout}>Sign out</button></div>
      </aside>

      <main className="adm-main">
        <div className="page-head"><div><h1>{tab}</h1><p className="sub">{DESC[tab]}</p></div><a className="btn btn-ghost view-site" href="/" target="_blank">View site ↗</a></div>
        {tab === "Overview" && <Overview name={name} onGo={go} />}
        {tab === "Applications" && <Applications />}
        {tab === "Blog" && <Posts />}
        {tab === "Announcement" && <Announcement />}
        {tab === "Team" && <Team />}
      </main>
    </div>
  );
}
