"use client";
import Link from "next/link";
import { StatusPage, WifiOff } from "@/app/components/status-page";
import { Retry } from "@/app/components/retry";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const net = /fetch|network|load failed|timeout/i.test(error.message || "");
  return (
    <StatusPage code={net ? <span className="status-icon"><WifiOff /></span> : "500"} title={net ? <>Connection <em>hiccup.</em></> : <>Something broke on <em>our side.</em></>}
      text={net ? "We couldn't reach the server. Check your internet connection and try again." : "An unexpected error happened. It's not you — we've been notified and are looking into it."}
      note={error.digest ? `Error reference: ${error.digest}` : undefined}>
      <Retry onClick={reset} />
      <Link href="/" className="btn btn-line">Back to home</Link>
    </StatusPage>
  );
}
