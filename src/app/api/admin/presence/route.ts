import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { online } from "@/lib/presence";
export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ online: online() }, { headers: { "Cache-Control": "no-store" } });
}
