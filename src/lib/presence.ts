import "server-only";
// In-memory visitor heartbeat map (survives dev hot-reloads). Use Redis if you run several server instances.
const g = globalThis as unknown as { __presence?: Map<string, number> };
const seen = (g.__presence ??= new Map<string, number>());
export const ping = (sid: string) => { seen.set(sid, Date.now()); };
export function online() {
  const t = Date.now(); let n = 0;
  for (const [k, v] of seen) { if (t - v > 35000) seen.delete(k); else n++; }
  return n;
}
