// Network first, so updates always land. If the signal is gone, serve the last copy.
const BOX = "pamoja-1";
// The first visit saves the page and everything it links to, so one visit is enough to play offline.
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const box = await caches.open(BOX), page = await fetch("/"), html = await page.clone().text();
    await box.put("/", page);
    await box.addAll([...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]));
  })());
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), font = u.hostname.endsWith("gstatic.com") || u.hostname === "fonts.googleapis.com";
  if (e.request.method !== "GET" || u.pathname === "/ws" || (u.origin !== location.origin && !font)) return;
  e.respondWith((async () => {
    const box = await caches.open(BOX);
    if (font) { const hit = await box.match(e.request); if (hit) return hit; }
    try { const r = await fetch(e.request); if (r.ok || r.type === "opaque") box.put(e.request, r.clone()); return r; }
    catch (err) { const hit = await box.match(e.request, { ignoreSearch: true }); if (hit) return hit; throw err; }
  })());
});
