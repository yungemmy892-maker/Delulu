import "server-only";
import { clientIp } from "./limit";

export function describeDevice(ua = "") {
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "unknown OS";
  return `${browser} on ${os}`;
}

const priv = /^(local|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1|fc|fd)/i;
const lookup = async (ip: string) => {
  try {
    const r = await fetch(`https://ipwho.is/${ip}?fields=success,city,country`, { signal: AbortSignal.timeout(2500) });
    const d = await r.json();
    return d.success ? [d.city, d.country].filter(Boolean).join(", ") : "";
  } catch { return ""; }
};
/** City/country from host headers (Vercel/Cloudflare) or a best-effort IP lookup. */
export async function locate(req: Request) {
  const h = req.headers, country = h.get("x-vercel-ip-country") || h.get("cf-ipcountry"), city = h.get("x-vercel-ip-city") || h.get("cf-ipcity");
  if (country) return [city && decodeURIComponent(city), country].filter(Boolean).join(", ");
  const ip = clientIp(req);
  if (!priv.test(ip)) return (await lookup(ip)) || "Unknown location";
  return process.env.NODE_ENV !== "production" ? (await lookup("")) || "Local network" : "Unknown location"; // local dev: use this machine's public IP
}
