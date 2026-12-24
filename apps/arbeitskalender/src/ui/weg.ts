// Kleine Wegführung über das # in der Adresse: Die Zurück-Taste schließt so immer die oberste Ebene.
import { useSyncExternalStore } from 'react'

const lies = (): string => location.hash.replace(/^#/, '') || '/'
let weg = typeof location === 'undefined' ? '/' : lies()
const hoerer = new Set<() => void>()

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    weg = lies()
    for (const f of hoerer) f()
  })
}

/** Wie viele eigene Schritte liegen hinter uns? Davon hängt ab, ob „zurück“ die App verlassen würde. */
const tiefe = (): number => (typeof history.state === 'object' && history.state && 'tiefe' in history.state ? Number(history.state.tiefe) : 0)

function melde(): void {
  weg = lies()
  for (const f of hoerer) f()
}

export function geheZu(ziel: string, o: { ersetzen?: boolean } = {}): void {
  if (ziel === lies()) return
  if (o.ersetzen) history.replaceState({ tiefe: tiefe() }, '', `#${ziel}`)
  else history.pushState({ tiefe: tiefe() + 1 }, '', `#${ziel}`)
  melde()
}

/** Schließt die aktuelle Ebene: zurück, wenn wir von innen kamen, sonst zum angegebenen Ort. */
export function zurueck(sonst: string): void {
  if (tiefe() > 0) history.back()
  else geheZu(sonst, { ersetzen: true })
}

if (typeof window !== 'undefined') window.addEventListener('popstate', melde)

export const jetzigerWeg = (): string => weg
export function useWeg(): string[] {
  const w = useSyncExternalStore((f) => {
    hoerer.add(f)
    return () => hoerer.delete(f)
  }, jetzigerWeg)
  return w.split('/').filter(Boolean)
}
