import { Suspense } from "react";
import { getAdmin } from "@/lib/auth";
import { listAdmins } from "@/lib/store";
import { Dashboard } from "./dashboard";
import { AuthForm } from "./login";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

async function Gate() {
  const admin = await getAdmin();
  if (admin) return <Dashboard name={admin.name} />;
  return <AuthForm setup={(await listAdmins()).length === 0} />;
}
export default function AdminPage() {
  return <Suspense fallback={<div className="admin-load mono">Loading…</div>}><Gate /></Suspense>;
}
