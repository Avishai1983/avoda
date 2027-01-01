// שומר את האפליקציה במכשיר כדי שתיפתח מהר. לא נוגע בנתונים.
const C = 'avodahub-v2';
const OK = ['https://www.gstatic.com/firebasejs/', 'https://cdn.jsdelivr.net/npm/exceljs', 'https://fonts.'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.json', 'icon.png'].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('avodahub-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const tell = async () => { await new Promise(r => setTimeout(r, 2500)); for (const w of await self.clients.matchAll()) w.postMessage('new'); };
self.addEventListener('fetch', e => {
  const u = e.request.url, nav = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || !(u.startsWith(self.registration.scope) || OK.some(p => u.startsWith(p)))) return;
  const key = nav ? new Request(self.registration.scope) : e.request;
  const work = caches.open(C).then(async c => {
    const old = await c.match(key), was = nav && old ? old.clone() : null;
    const fresh = fetch(nav ? new Request(self.registration.scope, { cache: 'no-cache' }) : e.request).then(async r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(), test = was && r.ok ? r.clone() : null; await c.put(key, copy); if (test && await test.text() !== await was.text()) await tell(); }
      return r;
    });
    return { old, fresh };
  });
  e.respondWith(work.then(({ old, fresh }) => old || fresh));
  e.waitUntil(work.then(({ fresh }) => fresh).catch(() => {}));
});
