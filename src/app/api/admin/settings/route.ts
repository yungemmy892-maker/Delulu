import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/store";
const no = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });
const date = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");

export async function GET() { if (!(await getAdmin())) return no(); return NextResponse.json({ settings: await getSettings() }); }
export async function PUT(request: Request) {
  if (!(await getAdmin())) return no();
  const b = await request.json().catch(() => ({}));
  const s = (v: unknown, m: number) => (typeof v === "string" ? v.trim().slice(0, m) : "");
  return NextResponse.json({ settings: await saveSettings({ show: !!b.show, headline: s(b.headline, 80), deadline: date(b.deadline), startDate: date(b.startDate), note: s(b.note, 160) }) });
}

export async function DELETE() {
  if (!(await getAdmin())) return no();
  await saveSettings({ show: false, headline: "", deadline: "", startDate: "", note: "" });
  return NextResponse.json({ ok: true });
}
