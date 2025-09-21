// Service Worker to force cache bypass
const CACHE_NAME = 'giftsmostwanted-v' + Date.now();

self.addEventListener('install', function(event) {
  // Force immediate activation
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  // Clear all caches
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(cacheName) {
          return caches.delete(cacheName);
        })
      );
    }).then(function() {
      // Force all clients to reload
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(event) {
  const url = new URL(event.request.url);
  
  // Force no-cache for old JS files
  if (url.pathname.includes('main.493e7854.js') || 
      url.pathname.includes('main.3a4cae50.js') ||
      url.pathname.includes('main.7fb8ea62.js') ||
      url.pathname.includes('main.6e632f6e.js')) {
    
    // Redirect to correct JS file
    const correctUrl = url.origin + '/static/js/main.62a7458e.js?v=' + Date.now();
    event.respondWith(fetch(correctUrl, { cache: 'no-store' }));
    return;
  }
  
  // Force no-cache for all requests
  if (url.origin === location.origin) {
    event.respondWith(
      fetch(event.request.url + '?v=' + Date.now(), {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      })
    );
  }
});
