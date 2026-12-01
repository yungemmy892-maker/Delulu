import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { addAdmin, addNotice, consumeInvite, findAdminByEmail } from "@/lib/store";
import { checkPassword, hashPassword, signIn } from "@/lib/auth";
import { clientIp, limited, sameOrigin } from "@/lib/limit";
import { pushAll } from "@/lib/push";

// Admins can only join with a one-time invite code created by an existing admin.
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Invalid request." }, { status: 403 });
  if (limited(`register:${clientIp(request)}`, 6, 36e5)) return NextResponse.json({ message: "Too many attempts. Try again later." }, { status: 429 });
  const { code, email, name, password } = await request.json().catch(() => ({}));
  const e = typeof email === "string" ? email.trim().toLowerCase() : "", n = typeof name === "string" ? name.trim().slice(0, 80) : "";
  const err = !n ? "Add your name." : checkPassword(password);
  if (err) return NextResponse.json({ message: err }, { status: 400 });
  const bad = NextResponse.json({ message: "That invite is invalid or has expired." }, { status: 400 });
  if (typeof code !== "string" || !e || (await findAdminByEmail(e))) return bad;
  if (!(await consumeInvite(createHash("sha256").update(code.trim().toUpperCase()).digest("hex"), e))) return bad;
  const admin = await addAdmin({ name: n, email: e, hash: hashPassword(password) });
  if (!admin) return bad;
  await addNotice({ type: "admin", title: "New admin joined", detail: `${n} (${e}) accepted their invite`, actorId: admin.id });
  await pushAll({ title: "New admin joined", body: `${n} joined the DELU admin team` }, admin.id);
  const res = NextResponse.json({ ok: true });
  await signIn(res, admin, request);
  return res;
}
