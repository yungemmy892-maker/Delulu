import { NextResponse } from "next/server";
import { addNotice, findByPayRef, getCheckout, updateApplication } from "@/lib/store";
import { pushAll } from "@/lib/push";
import { clientIp, limited, sameOrigin } from "@/lib/limit";

// "I've made the bank transfer" — flags the registration so an admin can verify it and mark it paid.
export async function POST(request: Request) {
  if (!sameOrigin(request) || limited(`manual:${clientIp(request)}`, 10, 36e5)) return NextResponse.json({ message: "Please try again later." }, { status: 429 });
  const { ref } = await request.json().catch(() => ({}));
  const app = typeof ref === "string" ? await findByPayRef(ref) : undefined;
  if (!app || !app.payment || !(await getCheckout()).instructions) return NextResponse.json({ message: "This option isn't available." }, { status: 404 });
  if (app.payment.status === "pending") {
    await updateApplication(app.id, { payment: { ...app.payment, status: "submitted", method: "manual" } });
    const who = `${app.firstName} ${app.lastName}`;
    await addNotice({ type: "payment", title: "Transfer submitted — please verify", detail: who });
    await pushAll({ title: "Bank transfer submitted", body: `${who} says they've paid. Verify and mark as paid.`, url: "/admin" });
  }
  return NextResponse.json({ ok: true });
}
