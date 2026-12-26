/* Sublime PWA Service Worker */
const CACHE_SHELL = 'sublime-shell-v4';
const CACHE_ASSETS = 'sublime-assets-v4';
const CACHE_PUBLIC_DATA = 'sublime-public-data-v4';

const CORE_SHELL_URLS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './favicon.ico',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './pwa-maskable-512x512.png',
  './apple-touch-icon.png'
];

const CORE_IMAGE_URLS = [
  './assets/images/hero_event_banner_1797736505888.jpg',
  './assets/images/char_elena_1797736506220.jpg',
  './assets/images/char_minh_1797736505957.jpg',
  './assets/images/char_sora_1797736506081.jpg',
  './assets/images/char_linh_1797736505227.jpg',
  './assets/images/couple_banner_1797736507526.jpg'
];

const MAX_ASSET_ENTRIES = 120;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(CACHE_SHELL);
      await Promise.allSettled(
        CORE_SHELL_URLS.map(async (url) => {
          try {
            const res = await fetch(new Request(url, { cache: 'reload' }));
            if (res && res.ok) {
              await shellCache.put(url, res);
            }
          } catch (_err) {
            // Ignore optional precache failure in restricted dev environments
          }
        })
      );

      const assetsCache = await caches.open(CACHE_ASSETS);
      await Promise.allSettled(
        CORE_IMAGE_URLS.map(async (url) => {
          try {
            const res = await fetch(new Request(url, { cache: 'reload' }));
            if (res && res.ok) {
              await assetsCache.put(url, res);
            }
          } catch (_err) {
            // Ignore optional image precache failure
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([CACHE_SHELL, CACHE_ASSETS, CACHE_PUBLIC_DATA]);
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (!validCaches.has(key)) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  const data = event && event.data;
  if (!data) return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (data.type === 'CLEAR_PRIVATE_CACHES') {
    event.waitUntil(
      (async () => {
        await caches.delete(CACHE_PUBLIC_DATA);
      })()
    );
  }
});

function isNeverCachedApiOrAuth(url, request) {
  if (request.headers && request.headers.get('Authorization')) {
    return true;
  }

  const pathname = url.pathname || '';
  if (
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/api/otp') ||
    pathname.startsWith('/api/admin') ||
    pathname.startsWith('/api/vip/orders') ||
    pathname.startsWith('/api/wallet') ||
    pathname.startsWith('/api/levels') ||
    pathname.startsWith('/api/referrals') ||
    pathname.startsWith('/api/bot') ||
    pathname.startsWith('/api/ai') ||
    pathname.startsWith('/api/media') ||
    pathname.startsWith('/api/health') ||
    pathname.startsWith('/api/sync') ||
    pathname === '/api/chat' ||
    pathname.startsWith('/api/chat/')
  ) {
    return true;
  }

  const host = (url.hostname || '').toLowerCase();
  if (
    host.includes('identitytoolkit.googleapis.com') ||
    host.includes('securetoken.googleapis.com') ||
    host.includes('firestore.googleapis.com') ||
    host.includes('accounts.google.com') ||
    host.includes('apis.google.com') ||
    host.includes('firebaseapp.com') ||
    host.includes('firebaseio.com')
  ) {
    return true;
  }

  return false;
}

function isPublicReadonlyApi(url) {
  const pathname = url.pathname || '';
  return (
    pathname === '/api/events' ||
    pathname === '/api/chat-modules' ||
    pathname === '/api/vip/plans'
  );
}

function isFontOrImageAsset(url, request) {
  const host = (url.hostname || '').toLowerCase();
  if (host === 'fonts.googleapis.com' || host === 'fonts.gstatic.com') {
    return true;
  }
  const dest = request.destination || '';
  if (dest === 'image' || dest === 'font') {
    return true;
  }
  return /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf|eot)$/i.test(url.pathname || '');
}

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      const removeCount = keys.length - maxEntries;
      for (let i = 0; i < removeCount; i++) {
        await cache.delete(keys[i]);
      }
    }
  } catch (_err) {
    // Ignore cache trim errors
  }
}

async function networkFirst(request, cacheName, fallbackKeys, cacheFetchMode) {
  const cache = await caches.open(cacheName);
  try {
    const fetchReq = cacheFetchMode ? new Request(request, { cache: cacheFetchMode }) : request;
    const networkResponse = await fetch(fetchReq);
    if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
      cache.put(request, networkResponse.clone()).catch(() => {});
      if (cacheName === CACHE_ASSETS) {
        trimCache(CACHE_ASSETS, MAX_ASSET_ENTRIES);
      }
    }
    return networkResponse;
  } catch (_err) {
    const cached = await cache.match(request, { ignoreSearch: false });
    if (cached) return cached;
    const cachedIgnoreSearch = await caches.match(request, { ignoreSearch: true });
    if (cachedIgnoreSearch) return cachedIgnoreSearch;
    if (Array.isArray(fallbackKeys)) {
      for (const fb of fallbackKeys) {
        const match = await caches.match(fb);
        if (match) return match;
      }
    }
    throw _err;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!request || request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_err) {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never cache login, OTP, admin, wallet, Firebase auth/DB, or AI requests
  if (isNeverCachedApiOrAuth(url, request)) {
    return;
  }

  // Navigation requests (HTML shell): Network-First -> fallback to cached index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      networkFirst(request, CACHE_SHELL, ['./index.html', './'], 'no-cache').catch(
        () => new Response('<h1>Đang ngoại tuyến</h1><p>Vui lòng kết nối mạng và tải lại trang.</p>', {
          status: 503,
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        })
      )
    );
    return;
  }

  // Public read-only API endpoints (events, chat-modules, vip plans)
  if (url.origin === self.location.origin && (url.pathname || '').startsWith('/api/')) {
    if (isPublicReadonlyApi(url)) {
      event.respondWith(networkFirst(request, CACHE_PUBLIC_DATA, null, 'no-store'));
    }
    return;
  }

  // Images & fonts (local + Google Fonts): Network-First -> fallback to cache
  if (isFontOrImageAsset(url, request)) {
    event.respondWith(networkFirst(request, CACHE_ASSETS, null, null));
    return;
  }

  // Same-origin CSS, JS, manifest & static files: Network-First -> fallback to cache
  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(request, CACHE_SHELL, null, 'no-cache'));
  }
});
