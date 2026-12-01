import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { STATUSES, listApplications, updateApplication, type Status } from "@/lib/store";

const deny = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });
const csvCell = (v: string) => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`; // also blocks spreadsheet formula injection

export async function GET(request: Request) {
  if (!(await isAdmin())) return deny();
  const rows = await listApplications();
  if (new URL(request.url).searchParams.get("format") === "csv") {
    const head = ["Submitted", "First name", "Last name", "Email", "Portfolio", "Status", "Motivation"];
    const lines = rows.map((r) => [r.createdAt, r.firstName, r.lastName, r.email, r.portfolio, r.status, r.motivation].map(csvCell).join(","));
    return new NextResponse([head.map(csvCell).join(","), ...lines].join("\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="delu-applications.csv"' },
    });
  }
  return NextResponse.json({ applications: rows });
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) return deny();
  const { id, status } = await request.json().catch(() => ({}));
  if (typeof id !== "string" || !STATUSES.includes(status)) return NextResponse.json({ message: "Bad request" }, { status: 400 });
  const row = await updateApplication(id, { status: status as Status });
  return row ? NextResponse.json({ application: row }) : NextResponse.json({ message: "Not found" }, { status: 404 });
}
