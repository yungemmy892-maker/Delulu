"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "./api";

type Status = "new" | "reviewing" | "shortlisted" | "declined";
type App = { id: string; firstName: string; lastName: string; email: string; motivation: string; portfolio: string; status: Status; emailed: boolean; createdAt: string; country?: string; city?: string; heardFrom?: string; agreedAt?: string; payment?: { status: string; amount: number; currency: string; reference?: string; method?: string; paidAt?: string; label?: string } };
const STATUSES: Status[] = ["new", "reviewing", "shortlisted", "declined"];
const payLabel = (s: string) => ({ paid: "Paid", free: "Registered", submitted: "Transfer sent", pending: "Unpaid" })[s] || s;
const money = (a: number, c: string) => { try { return new Intl.NumberFormat("en", { style: "currency", currency: c }).format(a); } catch { return `${a} ${c}`; } };
const when = (iso: string, long = false) => new Date(iso).toLocaleString("en-GB", long ? { dateStyle: "medium", timeStyle: "short" } : { day: "numeric", month: "short" });

export function Applications({ onEmail }: { onEmail: (id: string) => void }) {
  const router = useRouter();
  const [apps, setApps] = useState<App[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [sel, setSel] = useState<string | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api<{ applications: App[] }>("/api/admin/applications").then((r) => { if (r.ok) setApps(r.data.applications); else if (!r.data.applications) router.refresh(); }).catch(() => setErr("Couldn't load applications."));
  }, [router]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setSel(null); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);

  const shown = useMemo(() => (apps || []).filter((a) => (filter === "all" || a.status === filter) && `${a.firstName} ${a.lastName} ${a.email} ${a.city} ${a.country}`.toLowerCase().includes(q.toLowerCase())), [apps, q, filter]);
  const count = (s: Status) => (apps || []).filter((a) => a.status === s).length;
  const cur = apps?.find((a) => a.id === sel) || null;

  async function setStatus(id: string, status: Status) {
    const prev = apps; setApps((p) => p && p.map((a) => (a.id === id ? { ...a, status } : a)));
    const r = await api("/api/admin/applications", "PATCH", { id, status });
    if (!r.ok) { setApps(prev); setErr("Couldn't update status."); }
  }
  async function markPaid(a: App) {
    if (!confirm(`Confirm ${a.firstName}'s payment? This sends their receipt and welcome email.`)) return;
    const r = await api<{ application: App }>("/api/admin/applications", "PATCH", { id: a.id, paid: true });
    if (r.ok) setApps((p) => p && p.map((x) => (x.id === a.id ? { ...x, payment: r.data.application.payment } : x))); else setErr(r.data.message || "Couldn't update payment.");
  }
  const info = cur ? ([["Email", <a key="e" href={`mailto:${cur.email}`}>{cur.email}</a>], ["Country", cur.country], ["City", cur.city], ["Heard about us via", cur.heardFrom], ["Accepted terms", cur.agreedAt && when(cur.agreedAt, true)],
    ["Payment", cur.payment && `${payLabel(cur.payment.status)} · ${cur.payment.amount > 0 ? money(cur.payment.amount, cur.payment.currency) : "no fee"}`], ["Payment reference", cur.payment?.reference], ["Paid on", cur.payment?.paidAt && cur.payment.status !== "pending" ? when(cur.payment.paidAt, true) : ""], ["Submitted", when(cur.createdAt, true)], ["Portfolio", cur.portfolio && <a key="p" href={cur.portfolio} target="_blank" rel="noopener noreferrer">{cur.portfolio} ↗</a>]] as [string, React.ReactNode][]) : [];

  return (
    <>
      <div className="toolbar">
        <input placeholder="Search name, email or city…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search applications" />
        <a className="btn btn-ghost" href="/api/admin/applications?format=csv">Export CSV ↓</a>
        <div className="chips">{(["all", ...STATUSES] as const).map((s) => <button key={s} className={filter === s ? "on" : ""} onClick={() => setFilter(s)}>{s} <span className="cnt">{apps ? (s === "all" ? apps.length : count(s)) : "·"}</span></button>)}</div>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="list">
        {apps === null ? <p className="empty">Loading…</p> : shown.length === 0 ? <p className="empty">{apps.length ? "No matches." : "Applications will appear here as they arrive."}</p> : shown.map((a) => (
          <article key={a.id}>
            <div className="row app-row" onClick={() => setSel(a.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setSel(a.id)}>
              <span className="av">{a.firstName[0]}{a.lastName[0]}</span>
              <div><strong>{a.firstName} {a.lastName} {a.payment && <span className={`pay-badge ${a.payment.status}`}>{payLabel(a.payment.status)}</span>}</strong><small>{a.email}</small></div>
              <small className="loc">{[a.city, a.country].filter(Boolean).join(", ")}</small>
              <time>{when(a.createdAt)}</time>
              <select value={a.status} className={`st ${a.status}`} onClick={(e) => e.stopPropagation()} onChange={(e) => setStatus(a.id, e.target.value as Status)} aria-label={`Status for ${a.firstName}`}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            </div>
          </article>
        ))}
      </div>

      {cur && <>
        <div className="scrim2" onClick={() => setSel(null)} />
        <aside className="sheet-r" role="dialog" aria-label={`${cur.firstName} ${cur.lastName}`}>
          <div className="sr-head"><span className="av big">{cur.firstName[0]}{cur.lastName[0]}</span><div><h2>{cur.firstName} {cur.lastName}</h2><small>{[cur.city, cur.country].filter(Boolean).join(", ") || "Location not given"}</small></div><button className="icon-btn" onClick={() => setSel(null)} aria-label="Close">✕</button></div>
          <label>Status<select value={cur.status} className={`st ${cur.status}`} onChange={(e) => setStatus(cur.id, e.target.value as Status)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <dl className="info">{info.map(([k, v]) => <div key={k} className="info-row"><dt>{k}</dt><dd>{v || "—"}</dd></div>)}</dl>
          <div><p className="mono sr-label">Why they want to join</p><p className="story">{cur.motivation}</p></div>
          <div className="actions"><button className="btn btn-ink" onClick={() => onEmail(cur.id)}>✉ Email {cur.firstName}</button>{cur.payment && cur.payment.status !== "paid" && cur.payment.status !== "free" && <button className="btn btn-lime-a" onClick={() => markPaid(cur)}>{cur.payment.amount > 0 ? "✓ Mark as paid" : "✓ Complete registration"}</button>}<button className="btn btn-ghost" onClick={() => setSel(null)}>Close</button></div>
        </aside>
      </>}
    </>
  );
}
