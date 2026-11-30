// GO ETF 오프라인 도우미: 항상 인터넷에서 새 버전을 먼저 받고, 안 되면 마지막에 받은 화면을 보여 줌
const C = 'goetf-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // 구글 서버·환율은 건드리지 않음
  e.respondWith(fetch(e.request).then(r => {
    const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./'))));
});
