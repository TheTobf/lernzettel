// Offline-Betrieb und neue Fassungen: Eine neue Fassung wird still geladen und übernommen, sobald es niemanden stört.
import { useSyncExternalStore } from 'react'
import { jetzigerWeg } from './weg.ts'

let wartend: ServiceWorker | null = null
let laedtNeu = false
const hoerer = new Set<() => void>()
const melde = (w: ServiceWorker | null) => {
  wartend = w
  for (const f of hoerer) f()
}

export function uebernimmFassung(): void {
  if (!wartend) return
  laedtNeu = true
  wartend.postMessage('uebernimm')
}

export const useNeueFassung = (): boolean =>
  useSyncExternalStore((f) => {
    hoerer.add(f)
    return () => hoerer.delete(f)
  }, () => wartend !== null)

export function meldeDienstAn(): void {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  const basis = import.meta.env.BASE_URL
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (laedtNeu) location.reload()
  })
  navigator.serviceWorker.register(`${basis}sw.js`, { scope: basis, updateViaCache: 'none' }).then((r) => {
    // Beim Öffnen liegt schon eine neue Fassung bereit: gleich nehmen, es ist noch nichts angefangen.
    if (r.waiting && navigator.serviceWorker.controller) {
      wartend = r.waiting
      return uebernimmFassung()
    }
    r.addEventListener('updatefound', () => {
      const neu = r.installing
      neu?.addEventListener('statechange', () => {
        if (neu.state === 'installed' && navigator.serviceWorker.controller) melde(neu)
      })
    })
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (wartend && ['/', '/stunden', '/teilen', '/mehr'].includes(jetzigerWeg())) uebernimmFassung()
      } else void r.update().catch(() => undefined)
    })
  }).catch((e: unknown) => console.warn('Offline-Betrieb nicht verfügbar', e))
}
