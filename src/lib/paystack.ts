import "server-only";
const key = () => process.env.PAYSTACK_SECRET_KEY || "";
export const paystackOn = () => !!key();
const H = () => ({ Authorization: `Bearer ${key()}`, "Content-Type": "application/json" });

export async function initialize(o: { email: string; amount: number; currency: string; reference: string; callback: string }) {
  const r = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: H(), body: JSON.stringify({ email: o.email, amount: Math.round(o.amount * 100), currency: o.currency, reference: o.reference, callback_url: o.callback }) });
  const d = await r.json().catch(() => null);
  return d?.status && d.data?.authorization_url ? (d.data.authorization_url as string) : null;
}
export async function verify(reference: string) {
  const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: H() });
  const d = await r.json().catch(() => null);
  return d?.status && d.data?.status === "success" ? { amount: Number(d.data.amount) / 100, currency: String(d.data.currency) } : null;
}
