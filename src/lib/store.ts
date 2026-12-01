import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const STATUSES = ["new", "reviewing", "shortlisted", "declined"] as const;
export type Status = (typeof STATUSES)[number];
export type Application = { id: string; firstName: string; lastName: string; email: string; motivation: string; portfolio: string; status: Status; emailed: boolean; createdAt: string };
export type Admin = { id: string; name: string; email: string; hash: string; createdAt: string; lastLogin?: { at: string; device: string; location: string } };
export type Session = { id: string; adminId: string; expires: number };
export type Post = { id: string; slug: string; title: string; excerpt: string; body: string; published: boolean; author: string; createdAt: string; updatedAt: string };
export type Settings = { show: boolean; headline: string; deadline: string; startDate: string; note: string };

const dir = process.env.DATA_DIR || path.join(process.cwd(), ".data");
const fileOf = (n: string) => path.join(dir, `${n}.json`);

// One global queue: every read-modify-write is serialised, so concurrent admins can't clobber each other.
let queue: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}
async function read<T>(n: string): Promise<T[]> {
  try { return JSON.parse(await fs.readFile(fileOf(n), "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return []; throw e; }
}
async function write(n: string, rows: unknown[]) {
  await fs.mkdir(dir, { recursive: true });
  const tmp = `${fileOf(n)}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(rows, null, 2));
  await fs.rename(tmp, fileOf(n)); // atomic swap
}
const get = <T>(n: string) => locked(() => read<T>(n));
const tx = <T, R>(n: string, fn: (rows: T[]) => R) => locked(async () => { const rows = await read<T>(n); const out = fn(rows); await write(n, rows); return out; });
const now = () => new Date().toISOString();

/* applications */
export const listApplications = () => get<Application>("applications");
export const addApplication = (i: Pick<Application, "firstName" | "lastName" | "email" | "motivation" | "portfolio">) =>
  tx<Application, Application | null>("applications", (rows) => {
    if (rows.some((r) => r.email === i.email)) return null;
    const row: Application = { ...i, id: randomUUID(), status: "new", emailed: false, createdAt: now() };
    rows.unshift(row); return row;
  });
export const updateApplication = (id: string, patch: Partial<Pick<Application, "status" | "emailed">>) =>
  tx<Application, Application | null>("applications", (rows) => { const r = rows.find((x) => x.id === id); if (!r) return null; Object.assign(r, patch); return r; });

/* admins + sessions */
export const listAdmins = () => get<Admin>("admins");
export const findAdminByEmail = async (email: string) => (await listAdmins()).find((a) => a.email === email.toLowerCase());
export const addAdmin = (i: { name: string; email: string; hash: string }, onlyIfEmpty = false) =>
  tx<Admin, Admin | null>("admins", (rows) => {
    if ((onlyIfEmpty && rows.length) || rows.some((a) => a.email === i.email)) return null;
    const a: Admin = { ...i, id: randomUUID(), createdAt: now() }; rows.push(a); return a;
  });
export async function removeAdmin(id: string) {
  await tx<Session, void>("sessions", (rows) => { for (let i = rows.length - 1; i >= 0; i--) if (rows[i].adminId === id) rows.splice(i, 1); });
  return tx<Admin, boolean>("admins", (rows) => { const i = rows.findIndex((a) => a.id === id); if (i < 0) return false; rows.splice(i, 1); return true; });
}
export const addSession = (s: Session) => tx<Session, void>("sessions", (rows) => { const t = Date.now(); for (let i = rows.length - 1; i >= 0; i--) if (rows[i].expires < t) rows.splice(i, 1); rows.push(s); });
export const findSession = async (id: string) => (await get<Session>("sessions")).find((s) => s.id === id);
export const deleteSession = (id: string) => tx<Session, void>("sessions", (rows) => { const i = rows.findIndex((s) => s.id === id); if (i >= 0) rows.splice(i, 1); });

/* blog */
const slugify = (t: string) => t.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "post";
export const listPosts = async (publishedOnly = false) =>
  (await get<Post>("posts")).filter((p) => !publishedOnly || p.published).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export const getPostBySlug = async (slug: string) => (await get<Post>("posts")).find((p) => p.slug === slug && p.published);
export const savePost = (i: { id?: string; title: string; excerpt: string; body: string; published: boolean }, author: string) =>
  tx<Post, Post | null>("posts", (rows) => {
    if (i.id) {
      const p = rows.find((x) => x.id === i.id); if (!p) return null;
      Object.assign(p, { title: i.title, excerpt: i.excerpt, body: i.body, published: i.published, updatedAt: now() }); return p;
    }
    let slug = slugify(i.title), n = 2; const base = slug;
    while (rows.some((x) => x.slug === slug)) slug = `${base}-${n++}`;
    const p: Post = { id: randomUUID(), slug, title: i.title, excerpt: i.excerpt, body: i.body, published: i.published, author, createdAt: now(), updatedAt: now() };
    rows.push(p); return p;
  });
export const deletePost = (id: string) => tx<Post, boolean>("posts", (rows) => { const i = rows.findIndex((p) => p.id === id); if (i < 0) return false; rows.splice(i, 1); return true; });

/* announcement / cohort dates */
const emptySettings: Settings = { show: false, headline: "", deadline: "", startDate: "", note: "" };
export const getSettings = async (): Promise<Settings> => ({ ...emptySettings, ...((await get<Settings>("settings"))[0] || {}) });
export const saveSettings = (s: Settings) => tx<Settings, Settings>("settings", (rows) => { rows.splice(0, rows.length, s); return s; });

/* notifications */
export type Notice = { id: string; type: "application" | "admin" | "login"; title: string; detail: string; createdAt: string; readBy: string[]; actorId?: string };
export const addNotice = (n: Pick<Notice, "type" | "title" | "detail" | "actorId">) =>
  tx<Notice, void>("notices", (rows) => { rows.unshift({ ...n, id: randomUUID(), createdAt: now(), readBy: [] }); rows.length = Math.min(rows.length, 200); });
export const listNotices = async (adminId: string) =>
  (await get<Notice>("notices")).filter((n) => n.actorId !== adminId).slice(0, 30).map(({ readBy, actorId, ...n }) => ({ ...n, read: readBy.includes(adminId) }));
export const markNoticesRead = (adminId: string) =>
  tx<Notice, void>("notices", (rows) => { for (const r of rows) if (!r.readBy.includes(adminId)) r.readBy.push(adminId); });
export const setLastLogin = (id: string, info: { at: string; device: string; location: string }) =>
  tx<Admin, void>("admins", (rows) => { const a = rows.find((x) => x.id === id); if (a) a.lastLogin = info; });
