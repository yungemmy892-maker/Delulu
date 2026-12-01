"use client";
import Link from "next/link";
import { useState } from "react";

const money = (a: number, c: string) => { try { return new Intl.NumberFormat("en", { style: "currency", currency: c }).format(a); } catch { return `${a} ${c}`; } };
type P = { refToken: string; firstName: string; amount: number; currency: string; label: string; instructions: string; status: string; paystack: boolean };

export function CheckoutClient({ refToken, firstName, amount, currency, label, instructions, status, paystack }: P) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "submitted">(status === "paid" || status === "free" ? "done" : status === "submitted" ? "submitted" : "idle");
  const [err, setErr] = useState("");
  const total = amount > 0 ? money(amount, currency) : "Free";

  async function post(url: string) {
    setState("busy"); setErr("");
    try {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: refToken }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setState("idle"); return setErr(d.message || "Something went wrong. Please try again."); }
      if (d.url) return void (location.href = d.url);
      setState(url.endsWith("manual") ? "submitted" : "done");
    } catch { setState("idle"); setErr("Network problem — please check your connection and try again."); }
  }

  if (state === "done") return (
    <section className="sheet"><div className="done"><div className="check">✓</div><h2>You&apos;re in, <em>{firstName}.</em></h2><p>Registration complete. We&apos;ve emailed you a welcome message{amount > 0 ? " and your payment receipt" : ""} — check your inbox (and spam, just in case).</p>
      <div className="done-actions"><Link href="/blog" className="btn btn-ink">Read the blog <span aria-hidden>↗</span></Link><Link href="/" className="btn btn-ghost">Back home</Link></div></div></section>
  );
  if (state === "submitted") return (
    <section className="sheet"><div className="done"><div className="check pending">⏳</div><h2>Thanks, <em>{firstName}.</em></h2><p>We&apos;ve noted your transfer. Our team will confirm it shortly and email you your receipt and welcome message.</p><Link href="/" className="btn btn-ink">Back home <span aria-hidden>↗</span></Link></div></section>
  );
  return (
    <section className="sheet" aria-live="polite">
      <p className="mono step-label">Step 2 of 2</p>
      <h2>Review &amp; confirm</h2>
      <div className="order">
        <div className="order-row"><span>{label}</span><b>{total}</b></div>
        <div className="order-row total"><span>Total due today</span><b>{total}</b></div>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      {amount <= 0 ? (
        <button className="btn btn-ink wide" disabled={state === "busy"} onClick={() => post("/api/checkout/pay")}>{state === "busy" ? "Completing…" : "Complete registration"} <span aria-hidden>→</span></button>
      ) : (
        <>
          {paystack && <button className="btn btn-ink wide" disabled={state === "busy"} onClick={() => post("/api/checkout/pay")}>{state === "busy" ? "Opening secure payment…" : `Pay ${total} securely`} <span aria-hidden>→</span></button>}
          {paystack && <p className="fine secure">🔒 Payments are processed securely by Paystack — card, bank transfer or USSD. We never see your card details.</p>}
          {instructions && (
            <div className="transfer"><p className="mono">{paystack ? "Or pay by bank transfer" : "Pay by bank transfer"}</p><p className="instr">{instructions}</p>
              <button className="btn btn-ghost wide" disabled={state === "busy"} onClick={() => post("/api/checkout/manual")}>I&apos;ve made the transfer</button></div>
          )}
          {!paystack && !instructions && <p className="notice">Online payment isn&apos;t open just yet. Your registration is saved — we&apos;ll email you the payment details shortly.</p>}
        </>
      )}
    </section>
  );
}
