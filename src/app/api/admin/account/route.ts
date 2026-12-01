import { NextResponse } from "next/server";
import { checkPassword, getAdmin, hashPassword, verifyPassword } from "@/lib/auth";
import { listAdmins, updateAdminHash } from "@/lib/store";
import { sameOrigin } from "@/lib/limit";

export async function PUT(request: Request) {
  const me = await getAdmin(); if (!me || !sameOrigin(request)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { current, next } = await request.json().catch(() => ({}));
  const admin = (await listAdmins()).find((a) => a.id === me.id);
  if (!admin || typeof current !== "string" || !verifyPassword(current, admin.hash)) return NextResponse.json({ message: "Your current password is wrong." }, { status: 400 });
  const err = checkPassword(next); if (err) return NextResponse.json({ message: err }, { status: 400 });
  await updateAdminHash(me.id, hashPassword(next));
  return NextResponse.json({ ok: true });
}
