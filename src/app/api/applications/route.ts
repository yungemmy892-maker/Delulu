import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { addApplication, addNotice, getCheckout } from "@/lib/store";
import { parseApplication } from "@/lib/validate";
import { clientIp, limited, sameOrigin } from "@/lib/limit";
import { pushAll } from "@/lib/push";

// Step 1 of 2: saves the registration and hands back a private checkout reference.
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Invalid request." }, { status: 403 });
  if (limited(`apply:${clientIp(request)}`, 8, 36e5)) return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  if (body.website) return NextResponse.json({ message: "Done.", ref: "" }, { status: 201 }); // honeypot

  const { errors, value } = parseApplication(body);
  if (errors.length) return NextResponse.json({ message: errors[0] }, { status: 400 });
  const cfg = await getCheckout(), payRef = randomBytes(12).toString("hex");
  const row = await addApplication({ ...value, payRef, payment: { status: "pending", amount: cfg.amount, currency: cfg.currency, label: cfg.label } });
  if (!row) return NextResponse.json({ message: "Looks like you've already registered with this email." }, { status: 409 });

  const who = `${row.firstName} ${row.lastName} · ${row.city}, ${row.country}`;
  await addNotice({ type: "application", title: "New registration", detail: who });
  await pushAll({ title: "New DELU registration", body: who, url: "/admin" });
  return NextResponse.json({ message: "Details saved — one more step.", ref: payRef }, { status: 201 });
}
