import { NextResponse } from "next/server";
import { findByPaymentRef } from "@/lib/store";
import { verify } from "@/lib/paystack";
import { finish, siteOrigin } from "@/lib/register";
import { clientIp, limited } from "@/lib/limit";

// Called after Paystack redirects back. We never trust the redirect — we ask Paystack.
export async function POST(request: Request) {
  if (limited(`verify:${clientIp(request)}`, 20, 36e5)) return NextResponse.json({ message: "Too many attempts." }, { status: 429 });
  const { reference } = await request.json().catch(() => ({}));
  const app = typeof reference === "string" ? await findByPaymentRef(reference) : undefined;
  if (!app || !app.payment) return NextResponse.json({ done: false, message: "We couldn't find that payment." }, { status: 404 });
  if (app.payment.status === "paid") return NextResponse.json({ done: true, firstName: app.firstName });
  const v = await verify(reference);
  if (!v || v.amount < app.payment.amount || v.currency !== app.payment.currency) return NextResponse.json({ done: false, message: "The payment wasn't completed." });
  await finish(app, siteOrigin(request), { status: "paid", method: "paystack", reference });
  return NextResponse.json({ done: true, firstName: app.firstName });
}
