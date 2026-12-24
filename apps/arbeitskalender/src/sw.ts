/// <reference lib="webworker" />
// Service Worker nur für diese App. Auf derselben Adresse liegen andere Apps mit eigenem Service Worker:
// Der Name des Zwischenspeichers enthält deshalb absichtlich weder „precache“ noch die Adresse – sonst räumt
// ihn die App eine Ebene höher bei ihrem nächsten Update weg.
import { setCacheNameDetails } from 'workbox-core'
import { createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string; revision: string | null })[] }

setCacheNameDetails({ prefix: 'arbeitskalender', precache: 'vorrat', runtime: 'laufend', suffix: 'v1' })
precacheAndRoute(self.__WB_MANIFEST)
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))

self.addEventListener('message', (e) => {
  if (e.data === 'uebernimm') void self.skipWaiting()
})
self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim())
})
