"use client";
import { useEffect, useState } from "react";
import { api } from "./api";

const key = (b64: string) => { const p = "=".repeat((4 - (b64.length % 4)) % 4), r = atob((b64 + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };

/** Turns browser push alerts on/off for this device (new applications, new admins). */
export function PushToggle() {
  const [state, setState] = useState<"loading" | "unsupported" | "off" | "on" | "denied">("loading");
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return setState("unsupported");
    if (Notification.permission === "denied") return setState("denied");
    navigator.serviceWorker.getRegistration("/sw.js").then((r) => r?.pushManager.getSubscription()).then((s) => setState(s ? "on" : "off")).catch(() => setState("off"));
  }, []);
  async function toggle() {
    try {
      const reg = (await navigator.serviceWorker.getRegistration("/sw.js")) || (await navigator.serviceWorker.register("/sw.js"));
      await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      if (existing) { await api("/api/admin/push", "DELETE", { endpoint: existing.endpoint }); await existing.unsubscribe(); return setState("off"); }
      if ((await Notification.requestPermission()) !== "granted") return setState("denied");
      const { data } = await api<{ publicKey: string }>("/api/admin/push");
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(data.publicKey) as BufferSource });
      await api("/api/admin/push", "POST", sub.toJSON()); setState("on");
    } catch { setState("off"); alert("Couldn't turn on alerts in this browser."); }
  }
  if (state === "loading" || state === "unsupported") return null;
  const title = state === "on" ? "Push alerts are ON for this device — click to turn off" : state === "denied" ? "Alerts are blocked in your browser settings" : "Turn on push alerts for new applications";
  return (
    <button className={`icon-btn push ${state}`} onClick={toggle} disabled={state === "denied"} title={title} aria-label={title} aria-pressed={state === "on"}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill={state === "on" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 2v2M5 9a7 7 0 0 1 14 0c0 6 2 7 2 7H3s2-1 2-7" /><path d="M10 20a2 2 0 0 0 4 0" />{state !== "on" && <path d="M3 3l18 18" />}</svg>
    </button>
  );
}
