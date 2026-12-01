const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export function parseApplication(b: Record<string, unknown>) {
  const firstName = str(b.firstName, 60), lastName = str(b.lastName, 60);
  const email = str(b.email, 120).toLowerCase(), motivation = str(b.motivation, 2000);
  let portfolio = str(b.portfolio, 200);
  if (portfolio && !/^https?:\/\//i.test(portfolio)) portfolio = `https://${portfolio}`;
  const errors: string[] = [];
  if (!firstName || !lastName) errors.push("Please add your first and last name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push("That email doesn't look right.");
  if (motivation.length < 30) errors.push("Tell us a bit more — at least a couple of sentences.");
  if (portfolio) { try { new URL(portfolio); } catch { errors.push("That link doesn't look valid."); } }
  return { errors, value: { firstName, lastName, email, motivation, portfolio } };
}
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
