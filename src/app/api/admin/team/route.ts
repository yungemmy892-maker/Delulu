import { NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import { getAdmin } from "@/lib/auth";
import { createInvite, findAdminByEmail, listAdmins, removeAdmin } from "@/lib/store";
const no = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });

export async function GET() {
  const me = await getAdmin(); if (!me) return no();
  return NextResponse.json({ me: me.id, admins: (await listAdmins()).map(({ id, name, email, createdAt, lastLogin }) => ({ id, name, email, createdAt, lastLogin })) });
}
// Creates a one-time invite code (valid 48h). The new admin picks their own permanent password when they join.
export async function POST(request: Request) {
  const me = await getAdmin(); if (!me) return no();
  const { email } = await request.json().catch(() => ({}));
  const e = typeof email === "string" ? email.trim().toLowerCase().slice(0, 120) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return NextResponse.json({ message: "Enter a valid email." }, { status: 400 });
  if (await findAdminByEmail(e)) return NextResponse.json({ message: "That email already has an account." }, { status: 409 });
  const code = randomBytes(5).toString("hex").toUpperCase();
  await createInvite({ hash: createHash("sha256").update(code).digest("hex"), email: e, by: me.name, expires: Date.now() + 48 * 36e5 });
  return NextResponse.json({ code, email: e }, { status: 201 });
}
export async function DELETE(request: Request) {
  const me = await getAdmin(); if (!me) return no();
  const id = new URL(request.url).searchParams.get("id") || "";
  if (id === me.id) return NextResponse.json({ message: "You can't remove your own account." }, { status: 400 });
  return (await removeAdmin(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ message: "Not found" }, { status: 404 });
}
