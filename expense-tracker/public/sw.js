// 極簡 Service Worker：快取 App 外殼，讓網頁可加到主畫面並離線開啟。
// API 請求一律走網路（不快取），確保資料即時。

const CACHE = 'expense-shell-v1';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './config.js',
    './manifest.webmanifest',
    './icon-192.png',
    './icon-512.png',
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url);
    // API 不快取
    if (url.pathname.startsWith('/api/')) return;
    // 其餘：cache-first，找不到再上網
    e.respondWith(
        caches.match(e.request).then((hit) => hit || fetch(e.request))
    );
});
