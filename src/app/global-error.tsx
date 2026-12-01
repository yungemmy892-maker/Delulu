"use client";
import { StatusPage } from "@/app/components/status-page";
import { Retry } from "@/app/components/retry";

// Last line of defence: replaces the root layout if it crashes, so it renders its own <html>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en"><body style={{ margin: 0, background: "#120d22", fontFamily: "system-ui,sans-serif" }}>
      <StatusPage code="500" title={<>We hit a <em>wall.</em></>} text="Something went seriously wrong on our side. Please try again in a moment."><Retry onClick={reset} /></StatusPage>
    </body></html>
  );
}
