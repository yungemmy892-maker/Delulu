import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { findByPayRef, updateApplication } from "@/lib/store";
import { initialize, paystackOn } from "@/lib/paystack";
import { finish, siteOrigin } from "@/lib/register";
import { clientIp, limited, sameOrigin } from "@/lib/limit";

// Step 2 of 2: free registrations complete here; paid ones get a Paystack payment link.
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Invalid request." }, { status: 403 });
  if (limited(`pay:${clientIp(request)}`, 15, 36e5)) return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429 });
  const { ref } = await request.json().catch(() => ({}));
  const app = typeof ref === "string" ? await findByPayRef(ref) : undefined;
  if (!app || !app.payment) return NextResponse.json({ message: "This checkout link isn't valid." }, { status: 404 });
  const origin = siteOrigin(request), p = app.payment;
  if (p.status === "paid" || p.status === "free") return NextResponse.json({ done: true });
  if (p.amount <= 0) { await finish(app, origin, { status: "free" }); return NextResponse.json({ done: true }); }
  if (!paystackOn()) return NextResponse.json({ message: "Online payment isn't switched on yet." }, { status: 503 });
  const reference = `DELU-${randomBytes(6).toString("hex")}`;
  const url = await initialize({ email: app.email, amount: p.amount, currency: p.currency, reference, callback: `${origin}/checkout/complete` });
  if (!url) return NextResponse.json({ message: "We couldn't start the payment. Please try again." }, { status: 502 });
  await updateApplication(app.id, { payment: { ...p, reference, method: "paystack" } });
  return NextResponse.json({ url });
}
