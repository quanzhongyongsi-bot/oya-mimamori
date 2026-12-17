// 大家さん見守り サービスワーカー: ネットワーク優先（オンラインでは常に最新を取得し、オフライン時だけ保存版を使う）
// 2026-12-17 導入。パパッとCook okazu-v80 と同じ構造（更新が端末に届かない問題の恒久対策）
// 版を上げる時は CACHE の版番号を上げること（例: oya-v2）
const CACHE = 'oya-v2';
const ASSETS = ['./', './index.html', './icon-512.png', './apple-touch-icon.png', './icon-192.png', './manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('oya-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    // 画面遷移（index.html）は必ずネットワーク優先。新バージョンを即反映し、オフライン時だけ保存版を返す
    e.respondWith(
      fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
