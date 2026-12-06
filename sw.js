/* v3 — 보관함 이름 v3
   v2 — 묶은 앱 파일(js/app.bundle.js) 보관으로 바꿈, 보관함 이름 v2로 올려 예전 파일을 지움
   v1 — 무대 화면 오프라인 보관
   왜: 홈 화면에 설치해서 쓰고, 인터넷이 잠깐 끊겨도 화면이 열리게.
   바뀐 파일은 버전 이름(CACHE)을 올리면 새로 받는다. */
const CACHE = 'da-stage-v3';
const SHELL = ['./', 'index.html', 'css/base.css?v=3', 'css/app.css?v=3', 'css/stage.css?v=3', 'js/app.bundle.js?v=3', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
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
