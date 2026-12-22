/* Cool Shade service worker: offline copy of the site, faster repeat visits, push alerts.
   No version to bump when you edit the menu. Pages, code and js/data.js are always fetched
   fresh first; the saved copy is used only when the signal is weak or gone. */
const SHELL = "cs-shell-v1", IMAGES = "cs-images-v1", FONTS = "cs-fonts-v1";
const SHELL_FILES = ["/", "/css/styles.css", "/js/data.js", "/js/app.js", "/js/pwa.js", "/manifest.webmanifest",
  "/images/logo.webp", "/icons/icon-192.png"];
const WAIT_MS = 2500;      // how long to wait on a weak signal before showing the saved copy
const MAX_IMAGES = 90;
let weakUntil = 0;         // after one slow page load, serve its files from the saved copy straight away

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(u => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  const keep = [SHELL, IMAGES, FONTS];
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("cs-") && !keep.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function freshFirst(e, req, key) {
  const cache = await caches.open(SHELL), saved = await cache.match(key);
  const net = fetch(req).then(async r => { if (r.ok && !r.redirected) await cache.put(key, r.clone()); return r; });
  if (!saved) return net;
  e.waitUntil(net.catch(() => {}));
  if (Date.now() < weakUntil) return saved;
  let timer;
  const slow = new Promise(res => { timer = setTimeout(res, WAIT_MS); });
  try {
    const r = await Promise.race([net, slow]);
    if (r && r.status < 500) return r;
  } catch {} finally { clearTimeout(timer); }
  weakUntil = Date.now() + 15000;
  return saved;
}
async function savedFirst(e, req, name) {
  const cache = await caches.open(name), saved = await cache.match(req);
  const net = fetch(req).then(async r => { if (r.ok) { await cache.put(req, r.clone()); if (name === IMAGES) await trim(cache); } return r; });
  if (!saved) return net;
  e.waitUntil(net.catch(() => {}));
  return saved;
}
async function trim(cache) {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_IMAGES)).map(k => cache.delete(k)));
}

self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET") return;
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") return e.respondWith(savedFirst(e, req, FONTS));
  if (u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  // Every address on the site (?source=app, ?order=success…) is the same page, so save it once as "/".
  if (req.mode === "navigate") { if (u.pathname === "/" || u.pathname === "/index.html") e.respondWith(freshFirst(e, req, "/")); return; }
  if (/^\/(images|icons)\//.test(u.pathname)) return e.respondWith(savedFirst(e, req, IMAGES));
  if (SHELL_FILES.includes(u.pathname)) e.respondWith(freshFirst(e, req, u.pathname));
});

// The installed app asks for the menu photos to be saved, so the menu looks right offline.
self.addEventListener("message", e => {
  if (!e.data || e.data.type !== "save-images" || !Array.isArray(e.data.urls)) return;
  e.waitUntil(caches.open(IMAGES).then(async c => { for (const u of e.data.urls.slice(0, 40)) if (!(await c.match(u))) await c.add(u).catch(() => {}); }));
});

/* ── Push alerts ── */
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || "Cool Shade", {
    body: d.body || "", icon: "/icons/icon-192.png", badge: "/icons/badge-96.png",
    tag: d.topic || undefined, renotify: !!d.topic, data: { url: d.url || "/?source=alert" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/", location.origin);
  if (url.origin !== location.origin) return;
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).find(c => new URL(c.url).pathname === "/");
    if (!open) return self.clients.openWindow(url.href);
    await open.focus();
    open.postMessage({ type: "go", hash: url.hash || "#home" });
  })());
});
