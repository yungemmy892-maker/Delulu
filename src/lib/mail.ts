import "server-only";
import { esc } from "./validate";
import { sanitizeEmail } from "./richtext";
import { fmtDate } from "./format";

export async function sendMail(to: string, subject: string, html: string) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.EMAIL_FROM || "DELU <onboarding@resend.dev>", to: [to], subject, html }) });
  return r.ok;
}
const FF = "Arial,Helvetica,sans-serif";

/** Follow-up emails written in the admin editor (HTML from the rich editor, sanitised). */
export function renderEmail(html: string, firstName: string, origin: string) {
  const body = sanitizeEmail(html).replace(/\{firstName\}/g, esc(firstName)).replace(/src="\/api\/media\//g, `src="${origin}/api/media/`);
  return `<div style="background:#f6f2ea;padding:24px 12px"><div style="max-width:560px;margin:auto;background:#fff;border-radius:20px;padding:32px;font-family:${FF};color:#120d22;line-height:1.6;font-size:16px"><div style="font-weight:800;font-size:22px;letter-spacing:-1px;margin-bottom:20px">DELU<span style="color:#6b3cff">.</span></div>${body}<p style="margin:32px 0 0;color:#6f6a80;font-size:12px">— The DELU team</p></div></div>`;
}

type W = { firstName: string; lastName: string; location: string; payment: string; cohort: string; start: string; origin: string };
const step = (n: number, t: string, d: string) => `<tr><td style="padding:0 0 20px"><table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr><td width="52" valign="top"><div style="width:38px;height:38px;border-radius:19px;background:#cbff4d;color:#120d22;font:700 16px/38px ${FF};text-align:center">${n}</div></td><td style="font-family:${FF};color:#120d22"><div style="font-weight:700;font-size:17px;letter-spacing:-.3px">${t}</div><div style="color:#6f6a80;font-size:14px;line-height:1.55;padding-top:3px">${d}</div></td></tr></table></td></tr>`;
const row = (k: string, v: string) => `<tr><td style="padding:11px 0;border-top:1px solid #e6e0d1;font:13px ${FF};color:#6f6a80" width="120">${k}</td><td style="padding:11px 0;border-top:1px solid #e6e0d1;font:700 14px ${FF};color:#120d22">${v}</td></tr>`;

/** The welcome email sent when registration (and checkout) is complete. Table layout + inline styles for every inbox. */
export function renderWelcome(o: W) {
  const f = esc(o.firstName), site = o.origin;
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f6f2ea">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">You're officially in, ${f}. Here's what happens next.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2ea"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:28px;overflow:hidden">
<tr><td style="background:#120d22;padding:32px 36px 0"><table role="presentation" width="100%"><tr><td style="font:800 26px ${FF};letter-spacing:-1.5px;color:#fff">DELU<span style="color:#cbff4d">.</span></td><td align="right"><span style="display:inline-block;background:#cbff4d;color:#120d22;font:700 11px ${FF};letter-spacing:1.5px;padding:7px 14px;border-radius:99px">WELCOME ABOARD</span></td></tr></table></td></tr>
<tr><td style="background:#120d22;padding:34px 36px 46px"><div style="font:800 44px/1 ${FF};letter-spacing:-2.5px;color:#ffffff">Welcome to <span style="font:italic 400 48px Georgia,serif;letter-spacing:-1px;color:#cbff4d">DELU</span>, ${f}.</div>
<div style="font:17px/1.6 ${FF};color:#cfc8ea;padding-top:18px">You're officially registered for the internship programme. We're so glad you're here — be a little delusional, and let's build something bold together.</div></td></tr>
<tr><td style="background:#6b3cff;padding:24px 36px"><table role="presentation" width="100%"><tr><td width="50%" style="font-family:${FF}"><div style="font:700 11px ${FF};letter-spacing:1.5px;color:#d9ceff">YOUR COHORT</div><div style="font:700 19px ${FF};color:#fff;padding-top:5px">${esc(o.cohort)}</div></td><td width="50%" style="font-family:${FF}"><div style="font:700 11px ${FF};letter-spacing:1.5px;color:#d9ceff">PROGRAMME STARTS</div><div style="font:700 19px ${FF};color:#fff;padding-top:5px">${esc(o.start)}</div></td></tr></table></td></tr>
<tr><td style="padding:40px 36px 12px"><div style="font:800 24px ${FF};letter-spacing:-1px;color:#120d22;padding-bottom:22px">What happens next</div><table role="presentation" width="100%">
${step(1, "We review your registration", "Our team goes through every registration personally and confirms your place.")}
${step(2, "Onboarding details land in your inbox", "We'll email you everything you need before day one — schedule, tools and who you'll meet.")}
${step(3, "Get in the DELU mindset", "Read our latest stories on the blog and start thinking about what you want to make.")}</table></td></tr>
<tr><td style="padding:4px 36px 8px"><div style="background:#f6f2ea;border-radius:20px;padding:20px 24px"><div style="font:700 11px ${FF};letter-spacing:1.5px;color:#6b3cff;padding-bottom:6px">YOUR REGISTRATION</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row("Name", `${f} ${esc(o.lastName)}`)}${row("Location", esc(o.location))}${row("Payment", esc(o.payment))}</table></div></td></tr>
<tr><td align="center" style="padding:30px 36px 42px"><a href="${esc(site)}/blog" style="display:inline-block;background:#120d22;color:#cbff4d;font:700 16px ${FF};text-decoration:none;padding:17px 32px;border-radius:99px">Read the DELU blog &nbsp;↗</a></td></tr>
<tr><td style="background:#120d22;padding:28px 36px;font:13px/1.7 ${FF};color:#a39bc4"><div style="font:italic 400 20px Georgia,serif;color:#cbff4d;padding-bottom:8px">Be a little delusional ✦</div>You're receiving this email because you registered for the DELU internship programme.<br><a href="${esc(site)}/terms" style="color:#d9ceff">Terms</a> &nbsp;·&nbsp; <a href="${esc(site)}/privacy" style="color:#d9ceff">Privacy</a> &nbsp;·&nbsp; <a href="${esc(site)}" style="color:#d9ceff">delu</a></div></td></tr>
</table></td></tr></table></body></html>`;
}
export const cohortText = (s: { show: boolean; headline: string; startDate: string }) => ({ cohort: (s.show && s.headline) || "2026 cohort", start: s.show && s.startDate ? fmtDate(s.startDate) : "We'll confirm your date soon" });

type R = { firstName: string; lastName: string; email: string; label: string; amount: string; method: string; reference: string; receiptNo: string; date: string; origin: string };
const rrow = (k: string, v: string) => `<tr><td style="padding:13px 0;border-top:1px solid #e6e0d1;font:13px ${FF};color:#6f6a80" width="42%">${k}</td><td align="right" style="padding:13px 0;border-top:1px solid #e6e0d1;font:700 14px ${FF};color:#120d22">${v}</td></tr>`;
/** Payment receipt email (table layout, inline styles). */
export function renderReceipt(o: R) {
  const e = esc;
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f6f2ea"><div style="display:none;max-height:0;overflow:hidden;opacity:0">Payment received — thank you, ${e(o.firstName)}. Receipt ${e(o.receiptNo)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2ea"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#fff;border-radius:28px;overflow:hidden">
<tr><td style="background:#120d22;padding:30px 34px"><table role="presentation" width="100%"><tr><td style="font:800 24px ${FF};letter-spacing:-1.5px;color:#fff">DELU<span style="color:#cbff4d">.</span></td><td align="right" style="font:700 11px ${FF};letter-spacing:1.5px;color:#a39bc4">PAYMENT RECEIPT</td></tr></table></td></tr>
<tr><td align="center" style="padding:40px 34px 8px"><div style="width:58px;height:58px;border-radius:29px;background:#cbff4d;color:#120d22;font:700 28px/58px ${FF};text-align:center;margin:0 auto 18px">✓</div><div style="font:700 13px ${FF};letter-spacing:1.5px;color:#6b3cff">PAYMENT RECEIVED</div><div style="font:800 46px/1.1 ${FF};letter-spacing:-2px;color:#120d22;padding:8px 0 6px">${e(o.amount)}</div><div style="font:15px/1.6 ${FF};color:#6f6a80">Thank you, ${e(o.firstName)} — your payment was successful.</div></td></tr>
<tr><td style="padding:26px 34px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rrow("Receipt number", e(o.receiptNo))}${rrow("Date", e(o.date))}${rrow("Item", e(o.label))}${rrow("Payment method", e(o.method))}${o.reference ? rrow("Reference", e(o.reference)) : ""}${rrow("Billed to", `${e(o.firstName)} ${e(o.lastName)}<br><span style="font-weight:400;color:#6f6a80">${e(o.email)}</span>`)}<tr><td style="padding:16px 0;border-top:2px solid #120d22;font:700 15px ${FF}">Total paid</td><td align="right" style="padding:16px 0;border-top:2px solid #120d22;font:800 18px ${FF}">${e(o.amount)}</td></tr></table></td></tr>
<tr><td style="padding:6px 34px 34px"><div style="background:#f6f2ea;border-radius:16px;padding:16px 20px;font:13px/1.6 ${FF};color:#6f6a80">Keep this email as your proof of payment. Your welcome email with next steps is on its way too.</div></td></tr>
<tr><td style="background:#120d22;padding:24px 34px;font:12px/1.7 ${FF};color:#a39bc4">You are receiving this receipt because you paid for the DELU internship programme.<br><a href="${e(o.origin)}/terms" style="color:#d9ceff">Terms</a> &nbsp;·&nbsp; <a href="${e(o.origin)}/privacy" style="color:#d9ceff">Privacy</a></td></tr></table></td></tr></table></body></html>`;
}
