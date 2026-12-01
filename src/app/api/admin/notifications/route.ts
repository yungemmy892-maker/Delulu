import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { listNotices, markNoticesRead } from "@/lib/store";

export async function GET() {
  const me = await getAdmin(); if (!me) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ notices: await listNotices(me.id) });
}
export async function POST() {
  const me = await getAdmin(); if (!me) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  await markNoticesRead(me.id);
  return NextResponse.json({ ok: true });
}
