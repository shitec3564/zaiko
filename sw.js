// 画面のファイルを端末に保存して、電波がなくても開けるようにする
const CACHE = 'zaiko-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // GASとの通信はそのまま
  // まず新しい版を取りに行き、3秒で取れなければ保存してある版を使う
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fresh = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    const slow = new Promise((_, reject) => setTimeout(reject, 3000));
    try { return await Promise.race([fresh, slow]); }
    catch { return (await cache.match(e.request, {ignoreSearch: true})) || fresh; }
  })());
});
