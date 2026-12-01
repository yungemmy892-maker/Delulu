"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PasswordField } from "./password-field";

export function AuthForm({ setup }: { setup: boolean }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState("");
  useEffect(() => { try { setLast(localStorage.getItem("delu_email") || ""); } catch {} }, []);
  async function go(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch(setup ? "/api/admin/setup" : "/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
    if (r.ok) { try { localStorage.setItem("delu_email", String(new FormData(e.currentTarget).get("email") || "")); } catch {} router.refresh(); } else { setErr((await r.json().catch(() => ({}))).message || "Couldn't sign in."); setBusy(false); }
  }
  return (
    <main className="login">
      <form onSubmit={go} className="sheet">
        <div className="logo">DELU<i /></div>
        <h1>{setup ? "Create the first admin" : "Admin sign in"}</h1>
        {setup && <p className="fine">No admins exist yet. This account will be able to add the rest of the team.</p>}
        {setup && <label>Your name<input name="name" required autoComplete="name" /></label>}
        <label>Email<input key={last} name="email" type="email" required autoComplete="email" defaultValue={last} autoFocus={!last} /></label>
        <PasswordField label="Password" hint={setup ? "at least 8 characters" : undefined} name="password" required minLength={setup ? 8 : undefined} autoComplete={setup ? "new-password" : "current-password"} />
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn btn-ink" disabled={busy}>{busy ? "One sec…" : setup ? "Create account" : "Sign in"}</button>
      </form>
    </main>
  );
}
