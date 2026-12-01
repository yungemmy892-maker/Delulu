"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Nav } from "@/app/components/nav";
import { Steps } from "@/app/components/steps";

export default function CheckoutComplete() {
  const [s, setS] = useState<{ state: "checking" | "ok" | "fail"; name?: string; msg?: string }>({ state: "checking" });
  const [ref, setRef] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search), reference = q.get("reference") || q.get("trxref") || "";
    try { setRef(sessionStorage.getItem("delu_ref") || ""); } catch {}
    if (!reference) return setS({ state: "fail", msg: "We couldn't find your payment reference." });
    fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference }) })
      .then(async (r) => { const d = await r.json().catch(() => ({})); setS(d.done ? { state: "ok", name: d.firstName } : { state: "fail", msg: d.message }); })
      .catch(() => setS({ state: "fail", msg: "Network problem — we couldn't confirm your payment. Please refresh this page." }));
  }, []);
  return (
    <main className="apply">
      <Nav dark />
      <div className="shell apply-grid">
        <aside><p className="mono tag"><b /> 2026 cohort</p><h1>{s.state === "ok" ? <>Payment <em>received.</em></> : s.state === "fail" ? <>Hmm, <em>that didn&apos;t work.</em></> : <>Confirming <em>payment…</em></>}</h1><Steps step={s.state === "ok" ? 3 : 2} /></aside>
        <section className="sheet" aria-live="polite">
          {s.state === "checking" && <div className="done"><div className="spinner" /><h2>One moment…</h2><p>We&apos;re confirming your payment with the bank.</p></div>}
          {s.state === "ok" && <div className="done"><div className="check">✓</div><h2>You&apos;re in, <em>{s.name}.</em></h2><p>Your payment went through. We&apos;ve emailed you a receipt and a welcome message — check your inbox.</p><div className="done-actions"><Link href="/blog" className="btn btn-ink">Read the blog <span aria-hidden>↗</span></Link><Link href="/" className="btn btn-ghost">Back home</Link></div></div>}
          {s.state === "fail" && <div className="done"><div className="check bad">!</div><h2>Payment not <em>confirmed.</em></h2><p>{s.msg || "The payment wasn't completed."} You haven't been charged unless your bank says otherwise.</p><div className="done-actions">{ref && <Link href={`/checkout?ref=${ref}`} className="btn btn-ink">Back to checkout <span aria-hidden>↗</span></Link>}<Link href="/" className="btn btn-ghost">Home</Link></div></div>}
        </section>
      </div>
    </main>
  );
}
