import { useSyncExternalStore } from 'react'

/** Einfaches Hash-Routing (#/fach/mathe), damit GitHub Pages und Offline-Betrieb ohne Server-Regeln funktionieren. */
export interface Route {
  teile: string[]
  query: URLSearchParams
}

function lies(): string {
  return location.hash
}

function abonniere(h: () => void): () => void {
  window.addEventListener('hashchange', h)
  return () => window.removeEventListener('hashchange', h)
}

export function zerlege(hash: string): Route {
  const ohne = hash.replace(/^#\/?/, '')
  const [pfad, q = ''] = ohne.split('?')
  return { teile: pfad.split('/').filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(q) }
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(abonniere, lies, lies)
  return zerlege(hash)
}

export const pfad = {
  start: () => '#/',
  fach: (id: string) => `#/fach/${encodeURIComponent(id)}`,
  /** weiter = an der letzten Leseposition öffnen, marke = zu dieser Überschrift oder diesem Kasten springen */
  zettel: (id: string, zusatz?: { weiter?: '1'; marke?: string }) => `#/zettel/${encodeURIComponent(id)}${zusatz ? `?${new URLSearchParams(zusatz)}` : ''}`,
  woche: () => '#/woche',
  test: (zettelId: string) => `#/test/${encodeURIComponent(zettelId)}`,
  abschluss: (fach: string) => `#/abschluss/${encodeURIComponent(fach)}`,
  falsche: (fach: string) => `#/falsche/${encodeURIComponent(fach)}`,
  ueben: (fach?: string) => (fach ? `#/ueben/${encodeURIComponent(fach)}` : '#/ueben'),
  luecken: (fach: string) => `#/luecken/${encodeURIComponent(fach)}`,
  plan: (fach?: string) => (fach ? `#/plan/${encodeURIComponent(fach)}` : '#/plan'),
  wichtig: (fach: string) => `#/wichtig/${encodeURIComponent(fach)}`,
  suche: () => '#/suche',
  neu: (bearbeiten?: string) => (bearbeiten ? `#/neu?bearbeiten=${encodeURIComponent(bearbeiten)}` : '#/neu'),
  mehr: () => '#/mehr',
  begriffe: (fach: string) => `#/begriffe/${encodeURIComponent(fach)}`,
}

export function geheZu(hash: string): void {
  location.hash = hash
}
