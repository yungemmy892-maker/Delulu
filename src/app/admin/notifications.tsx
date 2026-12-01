"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";

type N = { id: string; type: "application" | "admin" | "login" | "payment"; title: string; detail: string; createdAt: string; read: boolean };
const ICON = { application: "✎", admin: "★", login: "⌁", payment: "✓" } as const;
function ago(iso: string) {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 6e4));
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
}

export function Bell() {
  const [items, setItems] = useState<N[]>([]);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const unread = items.filter((i) => !i.read).length;
  const load = useCallback(async () => { const r = await api<{ notices: N[] }>("/api/admin/notifications"); if (r.ok) setItems(r.data.notices); }, []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) close(); };
    document.addEventListener("mousedown", away); return () => document.removeEventListener("mousedown", away);
  });
  function close() { setOpen(false); setItems((p) => p.map((i) => ({ ...i, read: true }))); }
  async function toggle() { if (open) return close(); setOpen(true); if (unread) await api("/api/admin/notifications", "POST"); }

  return (
    <div className="bell" ref={box}>
      <button className="icon-btn" onClick={toggle} aria-label={`Notifications${unread ? `, ${unread} new` : ""}`} aria-expanded={open}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></svg>
        {unread > 0 && <span className="badge">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="notes" role="dialog" aria-label="Notifications">
          <div className="notes-head"><strong>Notifications</strong></div>
          {items.length === 0 ? <p className="empty">You&apos;re all caught up.</p> : (
            <ul>{items.map((n) => (
              <li key={n.id} className={n.read ? "" : "new"}>
                <span className={`n-ico ${n.type}`}>{ICON[n.type]}</span>
                <div><strong>{n.title}</strong><small>{n.detail}</small></div>
                <time>{ago(n.createdAt)}</time>
              </li>
            ))}</ul>
          )}
        </div>
      )}
    </div>
  );
}
