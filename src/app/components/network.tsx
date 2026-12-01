"use client";
import { useEffect, useState } from "react";

/** Shows a friendly banner when the connection drops/returns. Optionally registers the offline-page service worker. */
export function NetworkStatus({ register = false }: { register?: boolean }) {
  const [state, setState] = useState<"ok" | "off" | "back">("ok");
  useEffect(() => {
    if (register && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (!navigator.onLine) setState("off");
    let t: ReturnType<typeof setTimeout>;
    const off = () => setState("off"), on = () => { setState("back"); t = setTimeout(() => setState("ok"), 3500); };
    window.addEventListener("offline", off); window.addEventListener("online", on);
    return () => { window.removeEventListener("offline", off); window.removeEventListener("online", on); clearTimeout(t); };
  }, [register]);
  if (state === "ok") return null;
  return <div className={`net-banner ${state === "back" ? "ok" : ""}`} role="status" aria-live="polite"><i />{state === "off" ? "You're offline — some things may not work." : "Back online ✓"}</div>;
}
