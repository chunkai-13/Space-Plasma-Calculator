const CACHE_NAME = 'plasma-calc-v6.11';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=6.11',
  './css/base.css?v=4.4',
  './css/layout.css?v=6.11',
  './css/components.css?v=4.4',
  './css/builder.css?v=4.4',
  './css/builder-cards.css?v=4.4',
  './css/lookup-equations.css?v=5.6',
  './css/modern-ui.css?v=5.3',
  './css/presets-layout.css?v=6.4',
  './css/presets-mobile.css?v=6.11',
  './css/units-layout.css?v=6.6',
  './css/builder-layout.css?v=6.10',
  './css/responsive.css?v=6.11',
  './constants.js?v=6.7',
  './js/i18n.js?v=6.9',
  './js/app-state-store.js?v=6.1',
  './js/plasma-core.js?v=4.4',
  './js/unit-system-engine.js?v=6.7',
  './js/equations-particle.js?v=4.4',
  './js/equations-mhd-waves.js?v=4.4',
  './js/equations-kinetic-shocks.js?v=4.4',
  './equations.js?v=4.4',
  './js/equation-solver.js?v=6.3',
  './js/calculator-core.js?v=4.4',
  './js/calculator-evaluator.js?v=4.4',
  './js/calculator-formatter.js?v=6.3',
  './js/formula-ast-engine.js?v=6.3',
  './calculator.js?v=5.8',
  './js/builder-cards-items.js?v=6.9',
  './js/builder-cards-list.js?v=6.9',
  './js/builder-preview.js?v=6.9',
  './js/tab-builder.js?v=6.9',
  './js/tab-lookup.js?v=6.7',
  './js/tab-equations.js?v=6.5',
  './js/preset-state-manager.js?v=6.5',
  './js/app-ui.js?v=6.3',
  './app.js?v=6.11',
  './katex/katex.min.js?v=4.4',
  './katex/katex.min.css?v=4.4',
  './icon.png?v=6.8',
  './apple-touch-icon.png?v=6.8',
  './icon-192.png?v=6.8',
  './icon-512.png?v=6.8',
  './favicon.png?v=6.8',
  './favicon-32.png?v=6.8',
  './favicon-16.png?v=6.8',
  './favicon.ico?v=6.8',
  './manifest.json?v=6.8'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) {
            return caches.delete(k);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Network-First (網路優先) 策略：在有網路時一律即時取得最新程式碼並更新快取，斷網時無縫降級至本機快取
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return networkRes;
      })
      .catch(() => caches.match(e.request))
  );
});
