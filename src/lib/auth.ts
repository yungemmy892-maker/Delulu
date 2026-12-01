import "server-only";
import { randomBytes, createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { addNotice, addSession, deleteSession, findSession, listAdmins, setLastLogin } from "./store";
import { describeDevice, locate } from "./device";

export const COOKIE = "delu_session";
const DAY = 864e5, DAYS = 60; // stays signed in for 60 days
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export function hashPassword(p: string) { const salt = randomBytes(16).toString("hex"); return `${salt}:${scryptSync(p, salt, 64).toString("hex")}`; }
export function verifyPassword(p: string, stored: string) {
  const [salt, h] = stored.split(":"); if (!salt || !h) return false;
  const a = Buffer.from(h, "hex"), b = scryptSync(p, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function startSession(res: NextResponse, adminId: string) {
  const token = randomBytes(32).toString("hex"); // only its hash is stored server-side
  await addSession({ id: sha(token), adminId, expires: Date.now() + DAYS * DAY });
  res.cookies.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400 });
}
export async function endSession(res: NextResponse) {
  const t = (await cookies()).get(COOKIE)?.value;
  if (t) await deleteSession(sha(t));
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
}
export async function getAdmin() {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  const s = await findSession(sha(t)); if (!s || s.expires < Date.now()) return null;
  const a = (await listAdmins()).find((x) => x.id === s.adminId);
  return a ? { id: a.id, name: a.name, email: a.email } : null;
}
export const isAdmin = async () => !!(await getAdmin());
export const checkPassword = (p: unknown) => (typeof p === "string" && p.length >= 8 && p.length <= 200 && /[A-Za-z]/.test(p) && /\d/.test(p) ? "" : "Use at least 8 characters with a letter and a number.");

/** Start a session and record where/what the admin signed in from. */
export async function signIn(res: NextResponse, admin: { id: string; name: string }, request: Request) {
  const device = describeDevice(request.headers.get("user-agent") || ""), location = await locate(request);
  await startSession(res, admin.id);
  await setLastLogin(admin.id, { at: new Date().toISOString(), device, location });
  await addNotice({ type: "login", title: `${admin.name} signed in`, detail: `${device} · ${location}`, actorId: admin.id });
}
