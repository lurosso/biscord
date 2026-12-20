// Biscord service worker: lets the installed app start offline. No data ever goes to a server.
const C = 'biscord-202612200127'
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', './manifest.webmanifest', './icon-192.png', './icon-180.png'])))
  self.skipWaiting()
})
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
// Network first (always the newest version, revalidated), cache only when offline.
self.addEventListener('fetch', e => {
  const r = e.request
  const u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin) return
  const key = u.origin + u.pathname // ignore ?queries: one cached copy per file
  e.respondWith(
    fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(res => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(C).then(c => c.put(key, copy))
        }
        return res
      })
      .catch(() => caches.match(key).then(m => m || caches.match('./')))
  )
})
self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
      if (cs[0]) {
        cs[0].focus()
        cs[0].postMessage({ t: 'notif', tag: e.notification.tag })
      } else self.clients.openWindow('./')
    })
  )
})
