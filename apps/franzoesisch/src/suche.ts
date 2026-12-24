import type { Word } from './types'
import { mitArtikel, ohneAkzente } from './text'

const deutsch = (s: string) => s.toLowerCase().normalize('NFC').trim()

/**
 * Wortsuche auf Deutsch und Französisch – Akzente dürfen fehlen (hotel → hôtel, ca va → ça va).
 * Rangfolge: exakter Treffer → Anfang → irgendwo enthalten; danach Lernreihenfolge.
 */
export function sucheWoerter(words: Word[], eingabe: string, max = 60): Word[] {
  const q = deutsch(eingabe)
  if (!q) return []
  const f = ohneAkzente(eingabe)

  const punkte = (w: Word) => {
    let best = 0
    const formen = [w.surface, mitArtikel(w), ...Object.values(w.formen ?? {})].map((x) => ohneAkzente(x))
    if (f) formen.forEach((t, i) => { best = Math.max(best, t === f ? (i < 2 ? 100 : 80) : t.startsWith(f) ? 70 : f.length >= 3 && t.includes(f) ? 40 : 0) })
    for (const m of w.meaningsDe.map(deutsch)) {
      // Bedeutungen wie „essen (Speisen)“: Wortgrenzen zählen mehr als Teile
      const woerter = m.split(/[\s,;/()-]+/).filter(Boolean)
      best = Math.max(best, m === q ? 95 : woerter.includes(q) ? 85 : woerter.some((x) => x.startsWith(q)) ? 60 : q.length >= 3 && m.includes(q) ? 30 : 0)
    }
    return best
  }

  return words
    .map((w) => ({ w, p: punkte(w) }))
    .filter((x) => x.p > 0)
    .sort((a, b) => b.p - a.p || a.w.rank - b.w.rank)
    .slice(0, max)
    .map((x) => x.w)
}
