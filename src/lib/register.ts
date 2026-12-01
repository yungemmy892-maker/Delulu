import "server-only";
import { addNotice, getSettings, updateApplication, type Application } from "./store";
import { cohortText, renderReceipt, renderWelcome, sendMail } from "./mail";
import { pushAll } from "./push";

export const siteOrigin = (r: Request) => (process.env.SITE_URL || "").replace(/\/$/, "") || new URL(r.url).origin;
const money = (a: number, c: string) => { try { return new Intl.NumberFormat("en", { style: "currency", currency: c }).format(a); } catch { return `${a} ${c}`; } };

export async function sendWelcome(app: Application, origin: string) {
  if (app.welcomeSent || !process.env.RESEND_API_KEY) return false;
  const p = app.payment, s = cohortText(await getSettings());
  const payment = p?.status === "paid" ? `Paid · ${money(p.amount, p.currency)}${p.reference ? ` · ${p.reference}` : ""}` : "Confirmed — no fee";
  const ok = await sendMail(app.email, `Welcome to DELU, ${app.firstName} 🎉`, renderWelcome({ firstName: app.firstName, lastName: app.lastName, location: [app.city, app.country].filter(Boolean).join(", ") || "—", payment, origin, ...s })).catch(() => false);
  if (ok) await updateApplication(app.id, { welcomeSent: true, emailed: true });
  return ok;
}
export async function sendReceipt(app: Application, origin: string) {
  const p = app.payment;
  if (app.receiptSent || !process.env.RESEND_API_KEY || p?.status !== "paid") return false;
  const amount = money(p.amount, p.currency);
  const ok = await sendMail(app.email, `Your DELU payment receipt · ${amount}`, renderReceipt({ firstName: app.firstName, lastName: app.lastName, email: app.email, label: p.label || "Programme registration", amount, method: p.method === "paystack" ? "Card / bank (Paystack)" : p.method === "manual" ? "Bank transfer" : p.method || "Online", reference: p.reference || "", receiptNo: `DELU-R-${app.id.slice(0, 8).toUpperCase()}`, date: new Date(p.paidAt || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), origin })).catch(() => false);
  if (ok) await updateApplication(app.id, { receiptSent: true });
  return ok;
}
/** Marks registration complete (paid or free), alerts the team and sends the welcome email once. */
export async function finish(app: Application, origin: string, how: { status: "paid" | "free"; method?: string; reference?: string }) {
  const payment = { amount: 0, currency: "NGN", ...app.payment, status: how.status, method: how.method ?? app.payment?.method, reference: how.reference ?? app.payment?.reference, paidAt: new Date().toISOString() };
  const next = (await updateApplication(app.id, { payment })) || { ...app, payment };
  const who = `${app.firstName} ${app.lastName}`;
  const paid = how.status === "paid", amt = money(payment.amount, payment.currency);
  await addNotice({ type: paid ? "payment" : "application", title: paid ? "Payment received" : "Registration completed", detail: paid ? `${who} paid ${amt}` : who });
  await pushAll({ title: paid ? `💰 Payment received · ${amt}` : "Registration completed", body: paid ? `${who} has paid.` : who, url: "/admin" });
  if (paid) await sendReceipt(next, origin);
  await sendWelcome(next, origin);
  return next;
}
