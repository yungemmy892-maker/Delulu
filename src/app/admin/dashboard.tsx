"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "./api";
import { Applications } from "./applications";
import { Announcement } from "./announcement-panel";
import { Emails } from "./email-panel";
import { Bell } from "./notifications";
import { Overview } from "./overview";
import { Payments } from "./payments-panel";
import { Posts } from "./posts-panel";
import { PushToggle } from "./push-toggle";
import { Team } from "./team-panel";

const TABS = ["Overview", "Applications", "Blog", "Emails", "Payments", "Announcement", "Team"] as const;
type Tab = (typeof TABS)[number];
const DESC: Record<Tab, string> = {
  Overview: "Everything that needs your attention, in one place.",
  Applications: "Review applicants, open their full details and update their status.",
  Blog: "Write and publish stories for the website.",
  Emails: "Send follow-up emails to applicants, with your own fonts, colours, links and pictures.",
  Payments: "Set the registration fee, see payment methods and connection status.",
  Announcement: "Set the cohort dates shown on the homepage.",
  Team: "Invite admins, see where they signed in from, and manage your own password.",
};

export function Dashboard({ name }: { name: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Overview");
  const [menu, setMenu] = useState(false);
  const [live, setLive] = useState<number | null>(null);
  const [mailTo, setMailTo] = useState<string | undefined>();

  useEffect(() => { // live visitor count, refreshed every 5 seconds
    let on = true;
    const tick = () => api<{ online: number }>("/api/admin/presence").then((r) => on && r.ok && setLive(r.data.online)).catch(() => {});
    tick(); const t = setInterval(tick, 5000);
    return () => { on = false; clearInterval(t); };
  }, []);

  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); router.refresh(); }
  const go = (t: Tab) => { setTab(t); setMenu(false); window.scrollTo({ top: 0 }); };
  const email = (id: string) => { setMailTo(id); go("Emails"); };
  const links = TABS.map((t) => <button key={t} className={tab === t ? "on" : ""} aria-current={tab === t ? "page" : undefined} onClick={() => go(t)}>{t}</button>);

  return (
    <div className="adm">
      <header className="topbar">
        <button className="icon-btn burger" onClick={() => setMenu(true)} aria-label="Open menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
        <div className="logo">DELU<i /></div>
        <nav className="top-nav" aria-label="Admin">{links}</nav>
        <div className="top-right">
          <span className="live-chip" title="People on the website right now (updates every 5 seconds)"><i />{live ?? "–"} online</span>
          <PushToggle />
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
        {tab === "Overview" && <Overview name={name} onGo={go} live={live} />}
        {tab === "Applications" && <Applications onEmail={email} />}
        {tab === "Blog" && <Posts />}
        {tab === "Emails" && <Emails key={mailTo || "none"} preset={mailTo} />}
        {tab === "Payments" && <Payments />}
        {tab === "Announcement" && <Announcement />}
        {tab === "Team" && <Team />}
      </main>
    </div>
  );
}
