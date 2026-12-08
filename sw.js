// GO ETF 오프라인 도우미: 항상 인터넷에서 새 버전을 먼저 받고, 안 되면 마지막에 받은 화면을 보여 줌
const C = 'goetf-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // 구글 서버·환율은 건드리지 않음
  // 12/8: 화면(html)은 브라우저 저장본(최대 10분) 말고 꼭 서버에 새로 물어봄 — PC에 새 기능이 늦게 뜨던 일
  const page = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html');
  e.respondWith(fetch(page ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(r => {
    const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./'))));
});
// 12/6: 매달 투입일 알림 (PC 도우미가 보냄)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (_) { d = { title: 'GO ETF', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'GO ETF', {
    body: d.body || '', icon: 'icon-192.png', data: { url: d.url || './' }, tag: 'goetf-plan'
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if ('focus' in w) return w.focus();
    return clients.openWindow(e.notification.data.url || './');
  }));
});
