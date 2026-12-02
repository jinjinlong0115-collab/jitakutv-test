/* JitakuTV香港 — Service Worker（2026-11-27 rev2）
   v1 からの修正点：
   ・キャッシュ名を v2 に更新（古いキャッシュを確実に破棄）
   ・HTML が取れなかったときに index.html を返すフォールバックを廃止
     （別ページを開いたのにトップページが出る不具合の原因だった）
   ・CSS/画像などは stale-while-revalidate（まずキャッシュ、裏で更新）
   ・キャッシュするのは「正常なレスポンス」だけ
*/
const VERSION = 'jitakutv-v2';
const CORE = [
  './',
  './index.html',
  './assets/style.css',
  './assets/home.css',
  './assets/site.js',
  './assets/img/logo_nav.svg',
  './assets/img/pwa-icon-192.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // 問い合わせ送信など API はキャッシュしない
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) return;

  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');

  if (isHTML) {
    // HTML はネットワーク優先。失敗したら「同じURL」のキャッシュだけ使う。
    // （別ページの代わりにトップページを返すことはしない）
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // それ以外は stale-while-revalidate
  e.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});
