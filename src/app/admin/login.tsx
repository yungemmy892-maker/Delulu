"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PasswordField } from "./password-field";

type Mode = "setup" | "login" | "join";
const URL: Record<Mode, string> = { setup: "/api/admin/setup", login: "/api/admin/login", join: "/api/admin/register" };

export function AuthForm({ setup }: { setup: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(setup ? "setup" : "login");
  const [pre, setPre] = useState({ email: "", code: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search); let saved = "";
    try { saved = localStorage.getItem("delu_email") || ""; } catch {}
    const code = q.get("invite") || "";
    setPre({ email: q.get("email") || saved, code }); if (code && !setup) setMode("join");
  }, [setup]);

  async function go(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    const r = await fetch(URL[mode], { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(f)) });
    if (r.ok) { try { localStorage.setItem("delu_email", String(f.get("email") || "")); } catch {} history.replaceState(null, "", "/admin"); router.refresh(); }
    else { setErr((await r.json().catch(() => ({}))).message || "Something went wrong."); setBusy(false); }
  }
  const title = mode === "setup" ? "Create the first admin" : mode === "join" ? "Join the DELU team" : "Welcome back";
  return (
    <main className="login">
      <form onSubmit={go} className="sheet" key={mode + pre.email + pre.code}>
        <div className="logo">DELU<i /></div>
        {!setup && <div className="seg" role="tablist"><button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setErr(""); }}>Sign in</button><button type="button" role="tab" aria-selected={mode === "join"} className={mode === "join" ? "on" : ""} onClick={() => { setMode("join"); setErr(""); }}>Join with invite</button></div>}
        <h1>{title}</h1>
        {mode === "setup" && <p className="fine">No admins exist yet. This first account can invite the rest of the team.</p>}
        {mode === "join" && <p className="fine">Enter the invite code an admin sent you, then choose your own permanent password.</p>}
        {mode === "join" && <label>Invite code<input name="code" required defaultValue={pre.code} autoComplete="off" spellCheck={false} placeholder="A1B2C3D4E5" /></label>}
        {mode !== "login" && <label>Your name<input name="name" required autoComplete="name" /></label>}
        <label>Email<input name="email" type="email" required autoComplete="email" defaultValue={pre.email} autoFocus={mode === "login" && !pre.email} /></label>
        <PasswordField label={mode === "login" ? "Password" : "Choose a password"} hint={mode === "login" ? undefined : "8+ characters, a letter and a number"} name="password" required minLength={mode === "login" ? undefined : 8} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn btn-ink" disabled={busy}>{busy ? "One sec…" : mode === "login" ? "Sign in" : mode === "join" ? "Create my account" : "Create account"}</button>
        {mode === "login" && <p className="fine">You stay signed in on this device for 60 days.</p>}
      </form>
    </main>
  );
}
