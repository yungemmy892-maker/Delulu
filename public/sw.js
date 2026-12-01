// DELU service worker: admin push alerts + a friendly offline page.
const CACHE = "delu-offline-v1";
async function precache() {
  const c = await caches.open(CACHE);
  const r = await fetch("/offline");
  const html = await r.clone().text();
  await c.put("/offline", r);
  const css = [...html.matchAll(/href="([^"]+\.css[^"]*)"/g)].map((m) => m[1]);
  await Promise.all(css.map((u) => c.add(u).catch(() => {})));
}
self.addEventListener("install", (e) => { e.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") e.respondWith(fetch(req).catch(() => caches.match("/offline")));
  else if (req.destination === "style") e.respondWith(fetch(req).catch(() => caches.match(req)));
});
self.addEventListener("push", (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || "DELU", { body: d.body || "", data: { url: d.url || "/admin" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data.url || "/admin"));
});
