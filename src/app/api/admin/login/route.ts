import { NextResponse } from "next/server";
import { findAdminByEmail } from "@/lib/store";
import { signIn, verifyPassword } from "@/lib/auth";
import { clientIp, limited, sameOrigin } from "@/lib/limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Invalid request." }, { status: 403 });
  if (limited(`login:${clientIp(request)}`, 8, 15 * 6e4)) return NextResponse.json({ message: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  const { email, password } = await request.json().catch(() => ({}));
  if (typeof email === "string" && limited(`loginmail:${email.trim().toLowerCase()}`, 6, 15 * 6e4)) return NextResponse.json({ message: "Too many attempts for this account. Try again in a few minutes." }, { status: 429 });
  const admin = typeof email === "string" ? await findAdminByEmail(email.trim()) : undefined;
  if (!admin || typeof password !== "string" || !verifyPassword(password, admin.hash)) return NextResponse.json({ message: "Wrong email or password." }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  await signIn(res, admin, request);
  return res;
}
