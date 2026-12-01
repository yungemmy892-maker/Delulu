import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { addPushSub, removePushSub } from "@/lib/store";
import { vapidPublicKey } from "@/lib/push";
const no = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });

export async function GET() { if (!(await getAdmin())) return no(); return NextResponse.json({ publicKey: await vapidPublicKey() }); }
export async function POST(request: Request) {
  const me = await getAdmin(); if (!me) return no();
  const sub = await request.json().catch(() => null);
  if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return NextResponse.json({ message: "Bad subscription" }, { status: 400 });
  await addPushSub({ adminId: me.id, sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } } });
  return NextResponse.json({ ok: true });
}
export async function DELETE(request: Request) {
  if (!(await getAdmin())) return no();
  const { endpoint } = await request.json().catch(() => ({}));
  if (typeof endpoint === "string") await removePushSub(endpoint);
  return NextResponse.json({ ok: true });
}
