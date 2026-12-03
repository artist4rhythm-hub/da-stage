/* v1 — 무대 화면 오프라인 보관
   왜: 홈 화면에 설치해서 쓰고, 인터넷이 잠깐 끊겨도 화면이 열리게.
   바뀐 파일은 버전 이름(CACHE)을 올리면 새로 받는다. */
const CACHE = 'da-stage-v1';
const SHELL = ['./', 'index.html', 'css/base.css?v=1', 'css/app.css?v=1', 'css/stage.css?v=1', 'js/app.js', 'js/store.js', 'js/ui.js', 'js/render.js', 'js/parts.js', 'js/themes.js', 'js/data.js',
  'js/pages/home.js', 'js/pages/show.js', 'js/pages/play.js', 'js/pages/remote.js', 'js/pages/edit.js', 'js/pages/admin.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  /* 우리 파일: 먼저 인터넷에서 새로 받고, 안 되면 보관본 */
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  /* 글꼴: 보관본 먼저 */
  if (/fonts\.(googleapis|gstatic)\.com|hangeul\.pstatic\.net/.test(u.host)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return res; })));
  }
});
