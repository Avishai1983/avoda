// שומר את האפליקציה במכשיר כדי שתיפתח מהר. לא נוגע בנתונים.
const C = 'avodahub-v1';
const OK = ['https://www.gstatic.com/firebasejs/', 'https://cdn.jsdelivr.net/npm/exceljs', 'https://fonts.'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.json', 'icon.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('avodahub-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = e.request.url, nav = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || !(u.startsWith(self.registration.scope) || OK.some(p => u.startsWith(p)))) return;
  const key = nav ? new Request(self.registration.scope) : e.request;
  e.respondWith(caches.open(C).then(async c => {
    const old = await c.match(key);
    const fresh = fetch(nav ? new Request(self.registration.scope, { cache: 'no-cache' }) : e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(key, r.clone()); return r; });
    if (old) { fresh.catch(() => {}); return old; }
    return fresh;
  }));
});
