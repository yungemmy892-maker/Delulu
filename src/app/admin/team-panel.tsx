"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { PasswordField } from "./password-field";

type A = { id: string; name: string; email: string; lastLogin?: { at: string; device: string; location: string } };

export function Team() {
  const [admins, setAdmins] = useState<A[]>([]);
  const [me, setMe] = useState("");
  const [msg, setMsg] = useState("");
  const [invite, setInvite] = useState<{ code: string; link: string } | null>(null);
  const [pw, setPw] = useState<{ ok: boolean; text: string } | null>(null);
  const load = useCallback(async () => { const { data } = await api<{ admins: A[]; me: string }>("/api/admin/team"); setAdmins(data.admins || []); setMe(data.me || ""); }, []);
  useEffect(() => { load(); }, [load]);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setMsg(""); setInvite(null);
    const { ok, data } = await api<{ code: string; email: string }>("/api/admin/team", "POST", Object.fromEntries(new FormData(form)));
    if (!ok) return setMsg(data.message || "Couldn't create the invite.");
    setInvite({ code: data.code, link: `${location.origin}/admin?invite=${data.code}&email=${encodeURIComponent(data.email)}` }); form.reset();
  }
  async function remove(a: A) { if (confirm(`Remove ${a.name}? They'll be signed out.`)) { const r = await api(`/api/admin/team?id=${a.id}`, "DELETE"); if (!r.ok) setMsg(r.data.message || ""); load(); } }
  async function changePw(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form);
    const r = await api("/api/admin/account", "PUT", { current: f.get("current"), next: f.get("next") });
    setPw({ ok: r.ok, text: r.ok ? "Password changed." : r.data.message || "Couldn't change it." }); if (r.ok) form.reset();
  }

  return (
    <div className="team">
      <div className="list">{admins.map((a) => (
        <article key={a.id}><div className="row post-row"><div><strong>{a.name}{a.id === me && " (you)"}</strong><small>{a.email}</small></div><small className="seen">{a.lastLogin ? `${a.lastLogin.device} · ${a.lastLogin.location} · ${new Date(a.lastLogin.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}` : "Hasn't signed in yet"}</small>{a.id !== me ? <button className="btn btn-ghost" onClick={() => remove(a)}>Remove</button> : <span />}</div></article>
      ))}</div>

      <form className="panel" onSubmit={add}>
        <h2>Invite an admin</h2>
        <p className="fine">Enter their email to get a one-time invite code (valid 48 hours). They use it to join and choose their own permanent password — you never see it.</p>
        <label>Email<input name="email" type="email" required /></label>
        {msg && <p className="err" role="alert">{msg}</p>}
        {invite && <div className="invite"><p className="fine">Send them this code, or the link below:</p><div className="codebox">{invite.code}</div>
          <div className="actions"><button type="button" className="btn btn-ghost" onClick={() => navigator.clipboard?.writeText(invite.link)}>Copy invite link</button><button type="button" className="btn btn-ghost" onClick={() => navigator.clipboard?.writeText(invite.code)}>Copy code</button></div></div>}
        <div className="actions"><button className="btn btn-ink">Create invite</button></div>
      </form>

      <form className="panel" onSubmit={changePw}>
        <h2>Change my password</h2>
        <PasswordField label="Current password" name="current" required autoComplete="current-password" />
        <PasswordField label="New password" hint="8+ characters, a letter and a number" name="next" required minLength={8} autoComplete="new-password" />
        {pw && <p className={pw.ok ? "ok" : "err"} role="status">{pw.text}</p>}
        <div className="actions"><button className="btn btn-ink">Update password</button></div>
      </form>
    </div>
  );
}
