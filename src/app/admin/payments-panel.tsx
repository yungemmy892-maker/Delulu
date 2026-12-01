"use client";
import { FormEvent, useEffect, useState } from "react";
import { api } from "./api";

type C = { amount: number; currency: string; label: string; instructions: string };
const CUR = ["NGN", "USD", "GHS", "KES", "ZAR", "GBP", "EUR"];

export function Payments() {
  const [c, setC] = useState<C | null>(null);
  const [flags, setFlags] = useState({ paystack: false, email: false });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => { api<{ config: C; paystack: boolean; email: boolean }>("/api/admin/checkout").then((r) => { setC(r.data.config); setFlags({ paystack: r.data.paystack, email: r.data.email }); }); }, []);
  if (!c) return <p className="empty">Loading…</p>;
  const set = (k: keyof C, v: string | number) => setC({ ...c, [k]: v });
  async function save(e: FormEvent) { e.preventDefault(); const r = await api("/api/admin/checkout", "PUT", c); setMsg({ ok: r.ok, text: r.ok ? "Saved. New registrations will use these details." : r.data.message || "Couldn't save." }); }

  return (
    <div className="pay-grid">
      <form className="panel" onSubmit={save}>
        <h2>Registration checkout</h2>
        <p className="fine">This is step 2 of registration. Set the fee to <b>0</b> for a free registration — the checkout step still runs and the welcome email is sent.</p>
        <div className="row">
          <label>Fee<input type="number" min={0} step="0.01" value={c.amount} onChange={(e) => set("amount", e.target.value as unknown as number)} /></label>
          <label>Currency<select value={c.currency} onChange={(e) => set("currency", e.target.value)}>{CUR.map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        <label>What the fee is for<input value={c.label} onChange={(e) => set("label", e.target.value)} maxLength={80} placeholder="Programme registration" /></label>
        <label>Bank transfer details <small>optional — shown as an alternative at checkout</small><textarea rows={4} value={c.instructions} onChange={(e) => set("instructions", e.target.value)} maxLength={1000} placeholder={"Bank: …\nAccount name: …\nAccount number: …"} /></label>
        {msg && <p className={msg.ok ? "ok" : "err"} role="status">{msg.text}</p>}
        <div className="actions"><button className="btn btn-ink">Save checkout</button></div>
      </form>
      <aside className="box">
        <div className="box-head"><h2>Connections</h2></div>
        <div className="conn"><span className={`pill-state ${flags.paystack ? "on" : ""}`}>{flags.paystack ? "Connected" : "Not connected"}</span><div><strong>Paystack payments</strong><small>{flags.paystack ? "Card, bank transfer and USSD are live." : "Add PAYSTACK_SECRET_KEY to .env.local and restart to take online payments."}</small></div></div>
        <div className="conn"><span className={`pill-state ${flags.email ? "on" : ""}`}>{flags.email ? "Connected" : "Not connected"}</span><div><strong>Email (receipts &amp; welcome)</strong><small>{flags.email ? "Receipts and welcome emails are sent automatically." : "Add RESEND_API_KEY to .env.local and restart to send emails."}</small></div></div>
        <p className="fine">When someone pays, you get a push notification and a dashboard alert, and they get a receipt plus a welcome email. For bank transfers, open the applicant and press <b>Mark as paid</b> after you verify the money.</p>
      </aside>
    </div>
  );
}
