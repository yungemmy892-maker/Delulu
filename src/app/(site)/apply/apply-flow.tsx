"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Nav } from "@/app/components/nav";
import { Steps } from "@/app/components/steps";
import { COUNTRY_CODES, HEARD } from "@/lib/constants";

export function ApplyFlow({ art }: { art: React.ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "done">("idle");
  const [message, setMessage] = useState("");
  const [len, setLen] = useState(0);
  const [countries, setCountries] = useState<string[]>([]);

  useEffect(() => {
    let names: string[];
    try { const dn = new Intl.DisplayNames(["en"], { type: "region" }); names = COUNTRY_CODES.map((c) => dn.of(c) || c); } catch { names = [...COUNTRY_CODES]; }
    setCountries(names.sort((a, b) => a.localeCompare(b)));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setStatus("loading");
    const fd = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(fd), agree: fd.get("agree") === "on" }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setStatus("error"); return setMessage(d.message || "Something went wrong. Please try again."); }
      if (d.ref) { try { sessionStorage.setItem("delu_ref", d.ref); } catch {} router.push(`/checkout?ref=${d.ref}`); } else setStatus("done");
    } catch { setStatus("error"); setMessage("Network problem — please check your connection and try again."); }
  }

  return (
    <main className="apply">
      <Nav dark />
      <div className="shell apply-grid">
        <aside>
          <p className="mono tag"><b /> 2026 cohort</p>
          <h1>Start somewhere <em>great.</em></h1>
          <p>Tell us a little about yourself, then finish at checkout. It takes about two minutes.</p>
          <Steps step={1} />
          {art}
        </aside>
        <section className="sheet" aria-live="polite">
          {status === "done" ? (
            <div className="done"><div className="check">✓</div><h2>You&apos;re on our <em>radar.</em></h2><p>Thanks — we&apos;ll be in touch soon.</p><Link href="/" className="btn btn-ink">Back home <span aria-hidden>↗</span></Link></div>
          ) : (
            <form onSubmit={submit}>
              <p className="mono step-label">Step 1 of 2</p>
              <h2>Let&apos;s get acquainted.</h2>
              <div className="row">
                <label>First name<input required name="firstName" autoComplete="given-name" placeholder="Ada" maxLength={60} /></label>
                <label>Last name<input required name="lastName" autoComplete="family-name" placeholder="Okafor" maxLength={60} /></label>
              </div>
              <label>Email<input required type="email" name="email" autoComplete="email" placeholder="ada@example.com" maxLength={120} /></label>
              <div className="row">
                <label>Country<select required name="country" defaultValue="" autoComplete="country-name"><option value="" disabled>Select your country</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label>City<input required name="city" autoComplete="address-level2" placeholder="Lagos" maxLength={80} /></label>
              </div>
              <label>Where did you hear about the internship?<select required name="heardFrom" defaultValue=""><option value="" disabled>Choose one</option>{HEARD.map((h) => <option key={h}>{h}</option>)}</select></label>
              <label>What excites you about this internship?
                <textarea required name="motivation" rows={5} minLength={30} maxLength={2000} onChange={(e) => setLen(e.target.value.length)} placeholder="Tell us what you want to make, learn, or change…" />
                <small>{len}/2000</small>
              </label>
              <label>Portfolio or LinkedIn <em>optional</em><input name="portfolio" inputMode="url" placeholder="https://" maxLength={200} /></label>
              <label className="agree"><input type="checkbox" name="agree" required /> <span>I agree to the <Link href="/terms" target="_blank">Terms &amp; Conditions</Link> and the <Link href="/privacy" target="_blank">Privacy Policy</Link>.</span></label>
              <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
              {status === "error" && <p className="err" role="alert">{message}</p>}
              <button className="btn btn-ink" disabled={status === "loading"}>{status === "loading" ? "Saving…" : "Continue to checkout"} <span aria-hidden>→</span></button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
