import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { STATUSES, listApplications, listEmails, logEmail } from "@/lib/store";
import { renderEmail, sendMail } from "@/lib/mail";
import { limited } from "@/lib/limit";
import { siteOrigin } from "@/lib/register";
import { stripTags } from "@/lib/legacy";
const no = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });

export async function GET() { if (!(await getAdmin())) return no(); return NextResponse.json({ history: (await listEmails()).slice(0, 15), configured: !!process.env.RESEND_API_KEY }); }
export async function POST(request: Request) {
  const me = await getAdmin(); if (!me) return no();
  if (!process.env.RESEND_API_KEY) return NextResponse.json({ message: "Email sending isn't set up yet. Add RESEND_API_KEY to .env.local and restart." }, { status: 503 });
  if (limited(`mail:${me.id}`, 12, 36e5)) return NextResponse.json({ message: "Slow down — too many sends this hour." }, { status: 429 });
  const b = await request.json().catch(() => ({}));
  const subject = typeof b.subject === "string" ? b.subject.trim().slice(0, 150) : "", body = typeof b.body === "string" ? b.body.trim().slice(0, 200000) : "", aud = typeof b.audience === "string" ? b.audience : "";
  if (!subject || !(stripTags(body) || body.includes("<img"))) return NextResponse.json({ message: "Add a subject and a message." }, { status: 400 });
  const apps = await listApplications();
  let to: { email: string; firstName: string }[];
  if (aud === "test") to = [{ email: me.email, firstName: me.name.split(" ")[0] }];
  else if (aud === "all") to = apps;
  else if ((STATUSES as readonly string[]).includes(aud)) to = apps.filter((a) => a.status === aud);
  else if (aud.startsWith("id:")) to = apps.filter((a) => a.id === aud.slice(3));
  else return NextResponse.json({ message: "Choose who to send to." }, { status: 400 });
  to = to.slice(0, 300);
  if (!to.length) return NextResponse.json({ message: "No applicants match that selection." }, { status: 400 });
  const origin = siteOrigin(request);
  let sent = 0;
  for (let i = 0; i < to.length; i += 8) {
    const r = await Promise.all(to.slice(i, i + 8).map((t) => sendMail(t.email, subject, renderEmail(body, t.firstName, origin)).catch(() => false)));
    sent += r.filter(Boolean).length;
  }
  if (aud !== "test" && sent) await logEmail({ subject, audience: aud.startsWith("id:") ? "One applicant" : aud, count: sent, by: me.name });
  return NextResponse.json({ sent, failed: to.length - sent });
}
