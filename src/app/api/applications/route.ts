import { NextResponse } from "next/server";
import { addNotice, addApplication, updateApplication } from "@/lib/store";
import { parseApplication, esc } from "@/lib/validate";
import { clientIp, limited } from "@/lib/limit";

export async function POST(request: Request) {
  if (limited(`apply:${clientIp(request)}`, 5, 36e5))
    return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  // Honeypot: bots fill the hidden field; pretend success so they learn nothing.
  if (body.website) return NextResponse.json({ message: "Your application is in." }, { status: 201 });

  const { errors, value } = parseApplication(body);
  if (errors.length) return NextResponse.json({ message: errors[0] }, { status: 400 });
  const row = await addApplication(value);
  if (!row) return NextResponse.json({ message: "Looks like you've already applied with this email." }, { status: 409 });

  await addNotice({ type: "application", title: "New application", detail: `${row.firstName} ${row.lastName} · ${row.email}` });
  let emailed = false;
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "DELU <onboarding@resend.dev>",
          to: [row.email],
          subject: "We got your DELU application",
          html: `<div style="font-family:Arial,sans-serif;max-width:480px"><h1>You're on our radar, ${esc(row.firstName)}.</h1><p>Thanks for applying to the DELU internship programme. We read every application and will be in touch soon.</p><p>— The DELU team</p></div>`,
        }),
      });
      emailed = res.ok;
      if (emailed) await updateApplication(row.id, { emailed: true });
    } catch { /* email is best-effort; the application is already saved */ }
  }
  return NextResponse.json({ message: emailed ? "Your application is in — check your inbox for a confirmation." : "Your application is in. We'll be in touch soon." }, { status: 201 });
}
