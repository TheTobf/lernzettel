import { isoTag, naechsterTag, startOfDay } from './tag'
import type { CardKind, CardState, ReviewLogEntry } from './types'


/** Anteil „gewusst“ (Gut/Einfach bzw. richtig) an allen Bewertungen; „Kenn ich schon“ (0) zählt nicht. */
export function trefferquote(log: ReviewLogEntry[]) {
  const bewertet = log.filter((l) => l.rating >= 1)
  const q = (xs: ReviewLogEntry[]) => (xs.length ? xs.filter((l) => l.rating >= 3).length / xs.length : undefined)
  const proArt: Partial<Record<CardKind, number>> = {}
  for (const k of ['vokabel', 'quiz', 'form'] as CardKind[]) {
    const v = q(bewertet.filter((l) => l.kind === k))
    if (v !== undefined) proArt[k] = v
  }
  return { gesamt: q(bewertet), proArt }
}

/** Wochen-Spalten (Mo–So) der letzten `wochen` Wochen für die Lerntage-Übersicht; „heute“ ist der laufende Lerntag. */
export function heatmap(activeDays: Record<string, number>, wochen: number, now = Date.now()) {
  const heute = new Date(startOfDay(now))
  const wochentag = (heute.getDay() + 6) % 7 // Mo = 0
  const heuteTag = isoTag(heute)
  return Array.from({ length: wochen }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const tag = isoTag(new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - wochentag - (wochen - 1 - w) * 7 + d, 12))
      return { tag, anzahl: activeDays[tag] ?? 0, zukunft: tag > heuteTag, heute: tag === heuteTag }
    }))
}

/** Fällige Karten pro Tag für die nächsten `tage` Tage (heute inkl. Überfälliger). */
export function prognose(cards: CardState[], tage: number, now = Date.now()) {
  const grenzen = Array.from({ length: tage + 1 }, (_, i) => naechsterTag(now, i))
  const out = Array.from({ length: tage }, (_, i) => {
    const d = new Date(grenzen[i])
    return { tag: isoTag(d), kurz: `${d.getDate()}.`, anzahl: 0 }
  })
  for (const c of cards) {
    if (c.due >= grenzen[tage]) continue
    let i = grenzen.findIndex((g) => c.due < g) - 1
    if (i < 0) i = 0
    out[i].anzahl++
  }
  return out
}
