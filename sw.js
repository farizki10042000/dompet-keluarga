/* Mode offline: simpan file aplikasi di HP. Selalu coba ambil versi terbaru dulu, pakai simpanan kalau offline. */
const CACHE = 'dompet-v2';
const SHELL = ['./', 'index.html', 'config.js', 'css/style.css', 'manifest.webmanifest', 'assets/icon-192.png',
  'js/util.js', 'js/store.js', 'js/engine.js', 'js/engine-invest.js', 'js/metro.js', 'js/app.js', 'js/actions.js', 'js/main.js',
  'js/pages/common.js', 'js/pages/beranda.js', 'js/pages/budget.js', 'js/pages/analisa.js', 'js/pages/nabung.js', 'js/pages/portofolio.js',
  'js/pages/pasar.js', 'js/pages/rekening.js', 'js/pages/simulasi.js', 'js/pages/kalender.js', 'js/pages/risiko.js', 'data/market.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});
