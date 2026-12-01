import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const STATUSES = ["new", "reviewing", "shortlisted", "declined"] as const;
export type Status = (typeof STATUSES)[number];
export type Application = { id: string; firstName: string; lastName: string; email: string; motivation: string; portfolio: string; status: Status; emailed: boolean; createdAt: string; country?: string; city?: string; heardFrom?: string; agreedAt?: string; payRef?: string; payment?: Payment; welcomeSent?: boolean; receiptSent?: boolean };
export type Payment = { status: "pending" | "submitted" | "paid" | "free"; amount: number; currency: string; reference?: string; method?: string; paidAt?: string; label?: string };
export type Admin = { id: string; name: string; email: string; hash: string; createdAt: string; lastLogin?: { at: string; device: string; location: string } };
export type Session = { id: string; adminId: string; expires: number };
export type Post = { id: string; slug: string; title: string; excerpt: string; body: string; published: boolean; author: string; createdAt: string; updatedAt: string; format?: "html" };
export type Settings = { show: boolean; headline: string; deadline: string; startDate: string; note: string };

const dir = process.env.DATA_DIR || path.join(process.cwd(), ".data");
export const dataDir = dir;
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
export const addApplication = (i: Omit<Application, "id" | "status" | "emailed" | "createdAt">) =>
  tx<Application, Application | null>("applications", (rows) => {
    if (rows.some((r) => r.email === i.email)) return null;
    const row: Application = { ...i, id: randomUUID(), status: "new", emailed: false, createdAt: now() };
    rows.unshift(row); return row;
  });
export const updateApplication = (id: string, patch: Partial<Omit<Application, "id">>) =>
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
      Object.assign(p, { title: i.title, excerpt: i.excerpt, body: i.body, published: i.published, updatedAt: now(), format: "html" }); return p;
    }
    let slug = slugify(i.title), n = 2; const base = slug;
    while (rows.some((x) => x.slug === slug)) slug = `${base}-${n++}`;
    const p: Post = { id: randomUUID(), slug, title: i.title, excerpt: i.excerpt, body: i.body, published: i.published, author, createdAt: now(), updatedAt: now(), format: "html" };
    rows.push(p); return p;
  });
export const deletePost = (id: string) => tx<Post, boolean>("posts", (rows) => { const i = rows.findIndex((p) => p.id === id); if (i < 0) return false; rows.splice(i, 1); return true; });

/* announcement / cohort dates */
const emptySettings: Settings = { show: false, headline: "", deadline: "", startDate: "", note: "" };
export const getSettings = async (): Promise<Settings> => ({ ...emptySettings, ...((await get<Settings>("settings"))[0] || {}) });
export const saveSettings = (s: Settings) => tx<Settings, Settings>("settings", (rows) => { rows.splice(0, rows.length, s); return s; });

/* notifications */
export type Notice = { id: string; type: "application" | "admin" | "login" | "payment"; title: string; detail: string; createdAt: string; readBy: string[]; actorId?: string };
export const addNotice = (n: Pick<Notice, "type" | "title" | "detail" | "actorId">) =>
  tx<Notice, void>("notices", (rows) => { rows.unshift({ ...n, id: randomUUID(), createdAt: now(), readBy: [] }); rows.length = Math.min(rows.length, 200); });
export const listNotices = async (adminId: string) =>
  (await get<Notice>("notices")).filter((n) => n.actorId !== adminId).slice(0, 30).map(({ readBy, actorId, ...n }) => ({ ...n, read: readBy.includes(adminId) }));
export const markNoticesRead = (adminId: string) =>
  tx<Notice, void>("notices", (rows) => { for (const r of rows) if (!r.readBy.includes(adminId)) r.readBy.push(adminId); });
export const setLastLogin = (id: string, info: { at: string; device: string; location: string }) =>
  tx<Admin, void>("admins", (rows) => { const a = rows.find((x) => x.id === id); if (a) a.lastLogin = info; });

/* invites (admins join by one-time code, then choose their own permanent password) */
export type Invite = { id: string; hash: string; email: string; by: string; expires: number; used: boolean };
export const createInvite = (i: { hash: string; email: string; by: string; expires: number }) =>
  tx<Invite, void>("invites", (rows) => { const t = Date.now(); for (let k = rows.length - 1; k >= 0; k--) if (rows[k].expires < t || rows[k].used || rows[k].email === i.email) rows.splice(k, 1); rows.push({ ...i, id: randomUUID(), used: false }); });
export const consumeInvite = (hash: string, email: string) =>
  tx<Invite, boolean>("invites", (rows) => { const r = rows.find((x) => x.hash === hash && x.email === email && !x.used && x.expires > Date.now()); if (!r) return false; r.used = true; return true; });
export const updateAdminHash = (id: string, hash: string) =>
  tx<Admin, boolean>("admins", (rows) => { const a = rows.find((x) => x.id === id); if (!a) return false; a.hash = hash; return true; });

/* web push */
export type PushSub = { adminId: string; sub: { endpoint: string; keys: { p256dh: string; auth: string } } };
export const listPushSubs = () => get<PushSub>("push");
export const addPushSub = (p: PushSub) => tx<PushSub, void>("push", (rows) => { const i = rows.findIndex((x) => x.sub.endpoint === p.sub.endpoint); if (i >= 0) rows[i] = p; else rows.push(p); });
export const removePushSub = (endpoint: string) => tx<PushSub, void>("push", (rows) => { const i = rows.findIndex((x) => x.sub.endpoint === endpoint); if (i >= 0) rows.splice(i, 1); });
type Vapid = { publicKey: string; privateKey: string };
export const getVapid = async () => (await get<Vapid>("vapid"))[0] || null;
export const saveVapid = (k: Vapid) => tx<Vapid, void>("vapid", (rows) => { rows.splice(0, rows.length, k); });

/* email history */
export type EmailLog = { id: string; subject: string; audience: string; count: number; by: string; sentAt: string };
export const logEmail = (e: Omit<EmailLog, "id" | "sentAt">) => tx<EmailLog, void>("emails", (rows) => { rows.unshift({ ...e, id: randomUUID(), sentAt: now() }); rows.length = Math.min(rows.length, 100); });
export const listEmails = () => get<EmailLog>("emails");

/* lookups + checkout settings */
export const getApplication = async (id: string) => (await listApplications()).find((a) => a.id === id);
export const findByPayRef = async (ref: string) => (ref ? (await listApplications()).find((a) => a.payRef === ref) : undefined);
export const findByPaymentRef = async (reference: string) => (reference ? (await listApplications()).find((a) => a.payment?.reference === reference) : undefined);
export type Checkout = { amount: number; currency: string; label: string; instructions: string };
const emptyCheckout: Checkout = { amount: 0, currency: "NGN", label: "Programme registration", instructions: "" };
export const getCheckout = async (): Promise<Checkout> => ({ ...emptyCheckout, ...((await get<Checkout>("checkout"))[0] || {}) });
export const saveCheckout = (c: Checkout) => tx<Checkout, Checkout>("checkout", (rows) => { rows.splice(0, rows.length, c); return c; });
