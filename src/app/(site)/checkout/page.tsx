import Link from "next/link";
import { Suspense } from "react";
import { Nav } from "@/app/components/nav";
import { Graphic } from "@/app/components/graphic";
import { Steps } from "@/app/components/steps";
import { findByPayRef, getCheckout } from "@/lib/store";
import { paystackOn } from "@/lib/paystack";
import { CheckoutClient } from "./checkout-client";

export const metadata = { title: "Checkout" };
async function Loader({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref = "" } = await searchParams;
  const app = await findByPayRef(ref), cfg = await getCheckout();
  if (!app || !app.payment) return (
    <section className="sheet"><div className="done"><div className="check bad">!</div><h2>This link isn&apos;t <em>valid.</em></h2><p>The checkout link is missing or has expired. Start your registration again and we&apos;ll bring you right back here.</p><Link href="/apply" className="btn btn-ink">Start registration <span aria-hidden>↗</span></Link></div></section>
  );
  return <CheckoutClient refToken={ref} firstName={app.firstName} amount={app.payment.amount} currency={app.payment.currency} label={app.payment.label || cfg.label} instructions={cfg.instructions} status={app.payment.status} paystack={paystackOn()} />;
}
export default function CheckoutPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  return (
    <main className="apply">
      <Nav dark />
      <div className="shell apply-grid">
        <aside>
          <p className="mono tag"><b /> 2026 cohort</p>
          <h1>Almost <em>there.</em></h1>
          <p>One last step to lock in your place. Your details are saved.</p>
          <Steps step={2} />
          <Graphic slot="checkout" />
        </aside>
        <Suspense fallback={<section className="sheet"><p className="empty-state">Loading your checkout…</p></section>}><Loader searchParams={searchParams} /></Suspense>
      </div>
    </main>
  );
}
