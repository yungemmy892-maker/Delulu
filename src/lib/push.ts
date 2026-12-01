import "server-only";
import { getVapid, listPushSubs, removePushSub, saveVapid } from "./store";

async function setup() {
  const wp = (await import("web-push")).default;
  let k = await getVapid();
  if (!k) { k = wp.generateVAPIDKeys(); await saveVapid(k); }
  wp.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@delu.local", k.publicKey, k.privateKey);
  return { wp, publicKey: k.publicKey };
}
export const vapidPublicKey = async () => (await setup()).publicKey;

/** Send a push notification to every subscribed admin device (best-effort, never throws). */
export async function pushAll(payload: { title: string; body: string; url?: string }, exceptAdminId?: string) {
  try {
    const { wp } = await setup();
    const subs = (await listPushSubs()).filter((s) => s.adminId !== exceptAdminId);
    await Promise.all(subs.map(async (s) => {
      try { await wp.sendNotification(s.sub, JSON.stringify(payload)); }
      catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) await removePushSub(s.sub.endpoint); }
    }));
  } catch { /* push is optional */ }
}
