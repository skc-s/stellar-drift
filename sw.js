'use strict';
// 星海ドリフト service worker
// ページ読み込みは network-first（短いタイムアウトでキャッシュへ）、
// 静的アセットは stale-while-revalidate。旗API（別オリジン）と非GETは一切キャッシュしない。
const CACHE = 'stellar-drift-v1.3.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './og.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  return fetch(request, { signal: controller.signal })
    .then(response => {
      clearTimeout(timer);
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return response;
    })
    .catch(() => {
      clearTimeout(timer);
      return caches.match(request, { ignoreSearch: true })
        .then(hit => hit || caches.match('./index.html'));
    });
}

function staleWhileRevalidate(request) {
  return caches.open(CACHE).then(cache =>
    cache.match(request).then(hit => {
      const network = fetch(request).then(response => {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      }).catch(() => hit);
      return hit || network;
    })
  );
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // 旗API（stellar-drift-flags.app20261208.workers.dev）など別オリジンは素通し・キャッシュ禁止
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
