import { NextResponse } from "next/server";
import { getAdmin, checkPassword, hashPassword } from "@/lib/auth";
import { addNotice, addAdmin, listAdmins, removeAdmin } from "@/lib/store";
const no = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });

export async function GET() {
  const me = await getAdmin(); if (!me) return no();
  return NextResponse.json({ me: me.id, admins: (await listAdmins()).map(({ id, name, email, createdAt, lastLogin }) => ({ id, name, email, createdAt, lastLogin })) });
}
export async function POST(request: Request) {
  const me = await getAdmin(); if (!me) return no();
  const { name, email, password } = await request.json().catch(() => ({}));
  const n = typeof name === "string" ? name.trim().slice(0, 80) : "", e = typeof email === "string" ? email.trim().toLowerCase().slice(0, 120) : "";
  const err = !n ? "Add a name." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? "Enter a valid email." : checkPassword(password);
  if (err) return NextResponse.json({ message: err }, { status: 400 });
  const a = await addAdmin({ name: n, email: e, hash: hashPassword(password) });
  if (a) await addNotice({ type: "admin", title: "New admin added", detail: `${me.name} added ${a.name} (${a.email})`, actorId: me.id });
  return a ? NextResponse.json({ ok: true }, { status: 201 }) : NextResponse.json({ message: "That email already has an account." }, { status: 409 });
}
export async function DELETE(request: Request) {
  const me = await getAdmin(); if (!me) return no();
  const id = new URL(request.url).searchParams.get("id") || "";
  if (id === me.id) return NextResponse.json({ message: "You can't remove your own account." }, { status: 400 });
  return (await removeAdmin(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ message: "Not found" }, { status: 404 });
}
