// Biscord service worker: lets the installed app start offline. No data ever goes to a server.
const C = 'biscord-202612192314'
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', './manifest.webmanifest', './icon-192.png', './icon-180.png'])))
  self.skipWaiting()
})
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  const r = e.request
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(C).then(c => c.put(r, copy))
        }
        return res
      })
      .catch(() => caches.match(r).then(m => m || caches.match('./')))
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
