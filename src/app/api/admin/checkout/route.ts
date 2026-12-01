import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getCheckout, saveCheckout } from "@/lib/store";
import { paystackOn } from "@/lib/paystack";
const no = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });
const CURRENCIES = ["NGN", "USD", "GHS", "KES", "ZAR", "GBP", "EUR"];

export async function GET() { if (!(await getAdmin())) return no(); return NextResponse.json({ config: await getCheckout(), paystack: paystackOn(), email: !!process.env.RESEND_API_KEY }); }
export async function PUT(request: Request) {
  if (!(await getAdmin())) return no();
  const b = await request.json().catch(() => ({}));
  const amount = Number(b.amount), s = (v: unknown, m: number) => (typeof v === "string" ? v.trim().slice(0, m) : "");
  if (!Number.isFinite(amount) || amount < 0 || amount > 10_000_000) return NextResponse.json({ message: "Enter a valid amount (0 for free)." }, { status: 400 });
  const currency = CURRENCIES.includes(b.currency) ? b.currency : "NGN";
  return NextResponse.json({ config: await saveCheckout({ amount: Math.round(amount * 100) / 100, currency, label: s(b.label, 80) || "Programme registration", instructions: s(b.instructions, 1000) }) });
}
