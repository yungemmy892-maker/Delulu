"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { Nav } from "../components/nav";

export default function ApplyPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [len, setLen] = useState(0);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    try {
      const r = await fetch("/api/applications", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      const d = await r.json().catch(() => ({}));
      setStatus(r.ok ? "success" : "error");
      setMessage(d.message || "Something went wrong. Please try again.");
    } catch {
      setStatus("error"); setMessage("Network problem — please try again.");
    }
  }

  return (
    <main className="apply">
      <Nav dark />
      <div className="shell apply-grid">
        <aside>
          <p className="mono tag"><b /> 2026 cohort</p>
          <h1>Start somewhere <em>great.</em></h1>
          <p>Tell us a little about yourself. We read every application — promise.</p>
        </aside>
        <section className="sheet" aria-live="polite">
          {status === "success" ? (
            <div className="done">
              <div className="check">✓</div>
              <h2>You&apos;re on our <em>radar.</em></h2>
              <p>{message}</p>
              <Link href="/" className="btn btn-ink">Back home <span aria-hidden>↗</span></Link>
            </div>
          ) : (
            <form onSubmit={submit} noValidate={false}>
              <h2>Let&apos;s get acquainted.</h2>
              <div className="row">
                <label>First name<input required name="firstName" autoComplete="given-name" placeholder="Ada" maxLength={60} /></label>
                <label>Last name<input required name="lastName" autoComplete="family-name" placeholder="Okafor" maxLength={60} /></label>
              </div>
              <label>Email<input required type="email" name="email" autoComplete="email" placeholder="ada@example.com" maxLength={120} /></label>
              <label>What excites you about this internship?
                <textarea required name="motivation" rows={6} minLength={30} maxLength={2000} onChange={(e) => setLen(e.target.value.length)} placeholder="Tell us what you want to make, learn, or change…" />
                <small>{len}/2000</small>
              </label>
              <label>Portfolio or LinkedIn <em>optional</em><input name="portfolio" inputMode="url" placeholder="https://" maxLength={200} /></label>
              <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
              {status === "error" && <p className="err" role="alert">{message}</p>}
              <button className="btn btn-ink" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Send application"} <span aria-hidden>↗</span></button>
              <p className="fine">By applying, you agree that we may contact you about this application.</p>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
