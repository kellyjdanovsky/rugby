// Basic Service Worker to meet PWA installability requirements
const CACHE_NAME = 'rugby-manager-v1';
const urlsToCache = [
    './',
    './index.html',
    './manifest.json'
];

// URLs to exclude from service worker (sync server, etc.)
const EXCLUDED_URLS = [
    'localhost:3456',
    '127.0.0.1:3456'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(urlsToCache);
            })
    );
});

self.addEventListener('fetch', (event) => {
    const requestUrl = event.request.url;

    // Skip service worker for excluded URLs (sync server, etc.)
    if (EXCLUDED_URLS.some(excluded => requestUrl.includes(excluded))) {
        return; // Let the request pass through without service worker
    }

    // Simple fetch strategy: cache first, then network
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Return cache if found
                if (response) {
                    return response;
                }
                // Otherwise fetch from network - silently handle errors
                return fetch(event.request).catch(() => {
                    // Return a simple error response instead of throwing
                    return new Response('', { status: 503, statusText: 'Service Unavailable' });
                });
            })
    );
});
