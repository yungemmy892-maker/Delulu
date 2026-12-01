"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { RichEditor } from "./rich-editor";

type A = { id: string; firstName: string; lastName: string; email: string; status: string };
type H = { id: string; subject: string; audience: string; count: number; by: string; sentAt: string };
const STATUS = ["new", "reviewing", "shortlisted", "declined"];

export function Emails({ preset }: { preset?: string }) {
  const [apps, setApps] = useState<A[]>([]);
  const [history, setHistory] = useState<H[]>([]);
  const [configured, setConfigured] = useState(true);
  const [audience, setAudience] = useState(preset ? `id:${preset}` : "all");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("<p>Hi {firstName},</p><p><br></p><p><br></p><p>Best,<br>The DELU team</p>");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);

  const loadHistory = () => api<{ history: H[]; configured: boolean }>("/api/admin/email").then((r) => { setHistory(r.data.history || []); setConfigured(r.data.configured !== false); });
  useEffect(() => { api<{ applications: A[] }>("/api/admin/applications").then((r) => setApps(r.data.applications || [])); loadHistory(); }, []);

  const count = useMemo(() => audience === "all" ? apps.length : STATUS.includes(audience) ? apps.filter((a) => a.status === audience).length : audience.startsWith("id:") ? apps.filter((a) => a.id === audience.slice(3)).length : 1, [audience, apps]);
  async function send(test: boolean) {
    if (!subject.trim() || !body.trim()) return setMsg({ ok: false, text: "Add a subject and a message." });
    if (!test && !confirm(`Send this email to ${count} ${count === 1 ? "person" : "people"}?`)) return;
    setBusy(true); setMsg(null);
    const r = await api<{ sent: number; failed: number }>("/api/admin/email", "POST", { audience: test ? "test" : audience, subject, body });
    setBusy(false);
    setMsg(r.ok ? { ok: true, text: test ? "Test sent to your own email." : `Sent to ${r.data.sent}${r.data.failed ? ` · ${r.data.failed} failed` : ""}.` } : { ok: false, text: r.data.message || "Couldn't send." });
    if (r.ok && !test) loadHistory();
  }

  return (
    <div className="mail">
      {!configured && <p className="banner-warn"><b>Email isn&apos;t connected yet.</b> Add <code>RESEND_API_KEY</code> (and <code>EMAIL_FROM</code>) to <code>.env.local</code> and restart to enable sending. You can still write and preview here.</p>}
      <div className="panel wide">
        <h2>Write a follow-up</h2>
        <div className="row">
          <label>Send to
            <select value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option value="all">All applicants ({apps.length})</option>
              {STATUS.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)} applicants ({apps.filter((a) => a.status === s).length})</option>)}
              <optgroup label="One person">{apps.map((a) => <option key={a.id} value={`id:${a.id}`}>{a.firstName} {a.lastName} — {a.email}</option>)}</optgroup>
            </select>
          </label>
          <label>Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} placeholder="An update on your DELU application" /></label>
        </div>
        <div className="editor-mode"><button type="button" className={!preview ? "on" : ""} onClick={() => setPreview(false)}>Write</button><button type="button" className={preview ? "on" : ""} onClick={() => setPreview(true)}>Preview email</button></div>
        {preview ? <section className="email-preview"><div className="email-preview-bar"><span>From: DELU Team</span><span>Subject: {subject || "Your subject line"}</span></div><article dangerouslySetInnerHTML={{ __html: (body || "<p>Start writing to preview your email here.</p>").replaceAll("{firstName}", "Ada") }} /></section> : <RichEditor value={body} onChange={setBody} tokens={["{firstName}"]} minHeight={300} />}
        <p className="fine">Click <b>+ {"{firstName}"}</b> to greet each person by name. Uploaded pictures are sent as links to your site, so they only show for recipients once the site is online. Emails use web-safe fonts so they look right in every inbox.</p>
        {msg && <p className={msg.ok ? "ok" : "err"} role="status">{msg.text}</p>}
        <div className="actions">
          <button className="btn btn-ink" disabled={busy} onClick={() => send(false)}>{busy ? "Sending…" : `Send to ${count}`}</button>
          <button className="btn btn-ghost" disabled={busy} onClick={() => send(true)}>Send me a test</button>
        </div>
      </div>
      {history.length > 0 && <div className="box"><div className="box-head"><h2>Sent emails</h2></div>
        {history.map((h) => <div className="mini-row hist" key={h.id}><span className="n-ico admin">✉</span><div><strong>{h.subject}</strong><small>{h.audience} · {h.count} sent · by {h.by}</small></div><time>{new Date(h.sentAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</time></div>)}</div>}
    </div>
  );
}
