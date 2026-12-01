import { NextResponse } from "next/server";
import { ping } from "@/lib/presence";
import { clientIp, limited } from "@/lib/limit";

export async function POST(request: Request) {
  if (limited(`presence:${clientIp(request)}`, 60, 6e4)) return new NextResponse(null, { status: 204 });
  const { sid } = await request.json().catch(() => ({}));
  if (typeof sid === "string" && /^[\w-]{8,64}$/.test(sid)) ping(sid);
  return new NextResponse(null, { status: 204 });
}
