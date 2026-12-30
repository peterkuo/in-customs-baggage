'use strict';

// Keep the offline file aligned with the exact active release cache (`in-customs-baggage-${RELEASE}`).
// The browser releases the object URL when this document is unloaded.
const offlineLink = document.getElementById('offline');
if (offlineLink?.href && 'caches' in window && navigator.serviceWorker && URL.createObjectURL) {
  let bound = false;
  const originalHref = offlineLink.href;
  const cacheName = 'in-customs-baggage-' + RELEASE;
  const bindOffline = async () => {
    if (bound) return;
    try {
      await navigator.serviceWorker.ready;
      const cache = await caches.open(cacheName);
      const response = (await cache.match(originalHref, { ignoreSearch: true })) ||
        (await cache.match('./offline.html', { ignoreSearch: true }));
      if (!response?.ok) return;
      const file = await response.blob();
      if (!bound && (await file.text()).includes("const RELEASE = '" + RELEASE + "';")) {
        bound = true;
        offlineLink.href = URL.createObjectURL(file);
      }
    } catch { /* Direct download link remains functional on retry. */ }
  };
  bindOffline();
  window.addEventListener?.('webapp-cache-ready', bindOffline);
  navigator.serviceWorker.addEventListener?.('controllerchange', bindOffline);
}

// Both the shortcut and the touch target save the same clean, static document.
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || event.shiftKey ||
      event.ctrlKey === event.metaKey || event.key.toLowerCase() !== 's') return;
  const link = document.getElementById('offline');
  if (!link || !event.cancelable) return;
  event.preventDefault();
  if (!event.repeat) link.click();
});
