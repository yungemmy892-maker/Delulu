import { NextResponse } from "next/server";
import { addAdmin } from "@/lib/store";
import { checkPassword, hashPassword, signIn } from "@/lib/auth";

// Only works while there are zero admins: creates the first account, then locks itself.
export async function POST(request: Request) {
  const { name, email, password } = await request.json().catch(() => ({}));
  const n = typeof name === "string" ? name.trim().slice(0, 80) : "", e = typeof email === "string" ? email.trim().toLowerCase().slice(0, 120) : "";
  const err = !n ? "Add your name." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? "Enter a valid email." : checkPassword(password);
  if (err) return NextResponse.json({ message: err }, { status: 400 });
  const admin = await addAdmin({ name: n, email: e, hash: hashPassword(password) }, true);
  if (!admin) return NextResponse.json({ message: "Setup is already complete." }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  await signIn(res, admin, request);
  return res;
}
