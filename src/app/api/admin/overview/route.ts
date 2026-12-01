import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSettings, listAdmins, listApplications, listNotices, listPosts } from "@/lib/store";

export async function GET() {
  const me = await getAdmin(); if (!me) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const [apps, posts, admins, settings, activity] = await Promise.all([listApplications(), listPosts(), listAdmins(), getSettings(), listNotices(me.id)]);
  return NextResponse.json({
    counts: { total: apps.length, new: apps.filter((a) => a.status === "new").length, shortlisted: apps.filter((a) => a.status === "shortlisted").length, published: posts.filter((p) => p.published).length, drafts: posts.filter((p) => !p.published).length, admins: admins.length },
    recent: apps.slice(0, 5).map((a) => ({ id: a.id, name: `${a.firstName} ${a.lastName}`, email: a.email, createdAt: a.createdAt, status: a.status })),
    settings, activity: activity.slice(0, 6),
  });
}
