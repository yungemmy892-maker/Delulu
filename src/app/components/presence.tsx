"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Anonymous heartbeat so admins can see how many people are on the site right now. */
export function Presence() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/admin")) return;
    let sid = "";
    try { sid = sessionStorage.getItem("delu_sid") || ""; if (!sid) { sid = crypto.randomUUID(); sessionStorage.setItem("delu_sid", sid); } } catch { sid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); }
    const beat = () => { if (document.visibilityState === "visible") fetch("/api/presence", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid }), keepalive: true }).catch(() => {}); };
    beat(); const t = setInterval(beat, 15000);
    document.addEventListener("visibilitychange", beat);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", beat); };
  }, [path]);
  return null;
}
