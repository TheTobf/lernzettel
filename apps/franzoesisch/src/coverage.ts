import { situationStatus } from './progress'
import { isLearned } from './srs'
import { DAY, startOfDay } from './tag'
import type { CardState, Word } from './types'

/**
 * Geschätzte Wortabdeckung (0–100): Wie viel Prozent der gesprochenen Wörter in Filmen und Serien kennst du?
 * Jedes Kurswort bringt seinen gemessenen Anteil mit (Word.anteil, alle Formen zusammen). Weil Untertitel nicht genau
 * Alltagsgespräche sind und man nicht jede Form eines Worts sofort erkennt, zeigen wir eine Spanne statt einer Zahl.
 */
export function abdeckung(words: Word[], learned: Set<string>) {
  const mid = words.reduce((s, w) => s + (learned.has(w.id) ? w.anteil : 0), 0)
  return { mid: Math.round(mid), low: Math.round(mid * 0.85), high: Math.min(99, Math.round(mid * 1.03)) }
}

/** Was die Abdeckung praktisch heißt – bewusst nüchtern. */
export function stufe(pct: number) {
  if (pct < 25) return 'Du erkennst einzelne Wörter.'
  if (pct < 50) return 'Du schnappst Schlüsselwörter auf, aber noch keine ganzen Gespräche.'
  if (pct < 65) return 'Mit Zeigen, Gesten und Nachfragen kommst du durch Reise-Situationen.'
  if (pct < 78) return 'Langsame, einfache Gespräche gehen mit Nachfragen. Echtes Tempo ist noch zu schnell.'
  return 'Alltagsgesprächen folgst du grob. Lücken füllst du oft aus dem Zusammenhang.'
}

/**
 * Wie viele neue Wörter pro Tag du wirklich lernst: gemessen über die letzten bis zu 14 Tage,
 * erst ab 3 Lerntagen; vorher gilt das eingestellte Tageslimit.
 */
export function tempo(cards: CardState[], newPerDay: number, now = Date.now()) {
  const eingefuehrt = cards.filter((c) => c.kind === 'vokabel' && isLearned(c) && c.introducedAt)
  if (!eingefuehrt.length) return { proTag: newPerDay, gemessen: false }
  const erster = Math.min(...eingefuehrt.map((c) => c.introducedAt!))
  const tage = Math.min(14, Math.round((startOfDay(now) - startOfDay(erster)) / DAY) + 1)
  if (tage < 3) return { proTag: newPerDay, gemessen: false }
  const seit = startOfDay(now) - (tage - 1) * DAY
  const neu = eingefuehrt.filter((c) => c.introducedAt! >= seit).length
  return { proTag: Math.round((neu / tage) * 10) / 10, gemessen: true }
}

/** Hochrechnung bis zu einem Datum: Du lernst in Kursreihenfolge weiter und behältst, was du gelernt hast. */
export function hochrechnung(words: Word[], learned: Set<string>, proTag: number, tageBis: number) {
  const k = Math.max(0, Math.round(proTag * tageBis))
  const neu = [...words].sort((a, b) => a.rank - b.rank).filter((w) => !learned.has(w.id)).slice(0, k)
  const spaeter = new Set([...learned, ...neu.map((w) => w.id)])
  const sit = situationStatus(words, spaeter)
  return {
    woerter: spaeter.size,
    abdeckung: abdeckung(words, spaeter),
    situationenBereit: sit.filter((x) => x.ready).length,
    situationen: sit.length,
  }
}

/** Tage bis zu einem Datum (YYYY-MM-DD); undefined, wenn keins gesetzt oder vorbei. */
export function tageBis(datum: string, now = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datum)
  if (!m) return undefined
  const h = new Date(now)
  const n = Math.round((new Date(+m[1], +m[2] - 1, +m[3]).getTime() - new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime()) / DAY)
  return n >= 0 ? n : undefined
}
