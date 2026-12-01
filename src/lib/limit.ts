import "server-only";
const hits = new Map<string, number[]>();
/** Sliding-window limiter (per instance). Swap for Redis/Upstash if you scale horizontally. */
export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}
export const clientIp = (r: Request) => r.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
/** Rejects cross-site POSTs (cookies are also SameSite=Lax). */
export function sameOrigin(r: Request) { const o = r.headers.get("origin"); if (!o) return true; try { return new URL(o).host === r.headers.get("host"); } catch { return false; } }
