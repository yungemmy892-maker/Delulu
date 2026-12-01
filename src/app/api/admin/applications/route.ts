import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { STATUSES, getApplication, listApplications, updateApplication, type Status } from "@/lib/store";
import { finish, siteOrigin } from "@/lib/register";

const deny = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });
const csvCell = (v: string) => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`; // blocks spreadsheet formula injection

export async function GET(request: Request) {
  if (!(await getAdmin())) return deny();
  const rows = (await listApplications()).map(({ payRef, ...a }) => { void payRef; return a; });
  if (new URL(request.url).searchParams.get("format") === "csv") {
    const head = ["Submitted", "First name", "Last name", "Email", "Country", "City", "Heard via", "Portfolio", "Status", "Payment", "Amount", "Motivation"];
    const lines = rows.map((r) => [r.createdAt, r.firstName, r.lastName, r.email, r.country || "", r.city || "", r.heardFrom || "", r.portfolio, r.status, r.payment?.status || "", r.payment ? `${r.payment.amount} ${r.payment.currency}` : "", r.motivation].map(csvCell).join(","));
    return new NextResponse([head.map(csvCell).join(","), ...lines].join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="delu-applications.csv"' } });
  }
  return NextResponse.json({ applications: rows });
}

export async function PATCH(request: Request) {
  if (!(await getAdmin())) return deny();
  const { id, status, paid } = await request.json().catch(() => ({}));
  if (typeof id !== "string") return NextResponse.json({ message: "Bad request" }, { status: 400 });
  const app = await getApplication(id); if (!app) return NextResponse.json({ message: "Not found" }, { status: 404 });
  if (paid === true) { // manual confirmation (e.g. bank transfer) → receipt + welcome email + push
    const done = await finish(app, siteOrigin(request), { status: app.payment && app.payment.amount > 0 ? "paid" : "free", method: "manual" });
    return NextResponse.json({ application: done });
  }
  if (!(STATUSES as readonly string[]).includes(status)) return NextResponse.json({ message: "Bad request" }, { status: 400 });
  return NextResponse.json({ application: await updateApplication(id, { status: status as Status }) });
}
