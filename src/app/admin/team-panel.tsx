"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { PasswordField } from "./password-field";

type A = { id: string; name: string; email: string; lastLogin?: { at: string; device: string; location: string } };

export function Team() {
  const [admins, setAdmins] = useState<A[]>([]);
  const [me, setMe] = useState("");
  const [msg, setMsg] = useState("");
  const load = useCallback(async () => { const { data } = await api<{ admins: A[]; me: string }>("/api/admin/team"); setAdmins(data.admins || []); setMe(data.me || ""); }, []);
  useEffect(() => { load(); }, [load]);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget;
    const { ok, data } = await api("/api/admin/team", "POST", Object.fromEntries(new FormData(form)));
    setMsg(ok ? "Admin added. Share their password with them securely." : data.message || "Couldn't add admin.");
    if (ok) { form.reset(); load(); }
  }
  async function remove(a: A) { if (confirm(`Remove ${a.name}? They'll be signed out.`)) { const r = await api(`/api/admin/team?id=${a.id}`, "DELETE"); if (!r.ok) setMsg(r.data.message || ""); load(); } }

  return (
    <div className="team">
      <div className="list">{admins.map((a) => (
        <article key={a.id}><div className="row post-row"><div><strong>{a.name}{a.id === me && " (you)"}</strong><small>{a.email}</small></div><small className="seen">{a.lastLogin ? `${a.lastLogin.device} · ${a.lastLogin.location} · ${new Date(a.lastLogin.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}` : "Hasn't signed in yet"}</small>{a.id !== me ? <button className="btn btn-ghost" onClick={() => remove(a)}>Remove</button> : <span />}</div></article>
      ))}</div>
      <form className="panel" onSubmit={add}>
        <h2>Add an admin</h2>
        <div className="row"><label>Name<input name="name" required /></label><label>Email<input name="email" type="email" required /></label></div>
        <PasswordField label="Temporary password" hint="at least 8 characters" name="password" required minLength={8} autoComplete="new-password" />
        {msg && <p className="fine" role="status">{msg}</p>}
        <div className="actions"><button className="btn btn-ink">Add admin</button></div>
      </form>
    </div>
  );
}
