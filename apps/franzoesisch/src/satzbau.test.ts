import { describe, expect, it } from 'vitest'
import { kursdaten } from './testdaten'
import { artikelAufgabe, mischen, ordnenSaetze, ordnungRichtig, richtigeForm } from './satzbau'
import { rng } from './quiz'

const d = kursdaten()
const saetze = [...d.sentences.values()]
const alle = new Set(d.words.map((w) => w.id))

describe('Sätze bauen', () => {
  it('genug Sätze, gemischt nie schon gelöst, richtige Reihenfolge wird erkannt', () => {
    const s = ordnenSaetze(saetze, alle)
    expect(s.length).toBeGreaterThan(600)
    for (const x of s) {
      expect(mischen(x.chunks, rng(1)).join(' '), x.fr).not.toBe(x.fr)
      expect(ordnungRichtig(x.chunks, x)).toBe(true)
    }
    expect(ordnenSaetze(saetze, new Set())).toEqual([])
  })
})

describe('Artikel', () => {
  it('Regel: Geschlecht, Mehrzahl, Vokal', () => {
    expect(richtigeForm('bestimmt', { g: 'f', vor: 'gare' }, false)).toBe('la')
    expect(richtigeForm('bestimmt', { g: 'f', vor: 'eau' }, true)).toBe('l’')
    expect(richtigeForm('menge', { g: 'm', vor: 'pain' }, false)).toBe('du')
    expect(richtigeForm('dieser', { g: 'm', vor: 'hôtel' }, true)).toBe('cet')
    expect(richtigeForm('mein', { g: 'f', vor: 'amie' }, true)).toBe('mon')
    expect(richtigeForm('zu', { g: 'm', p: true, vor: 'toilettes' }, false)).toBe('aux')
  })
  it('jede Aufgabe: Antwort steht so im Satz und unter den Möglichkeiten, nur eine Möglichkeit passt', () => {
    let n = 0
    for (const s of saetze) {
      const a = artikelAufgabe(s, rng(3))
      if (!a) continue
      n++
      expect(a.options, s.fr).toContain(a.answer)
      expect(new Set(a.options).size).toBe(a.options.length)
      expect(s.fr.toLowerCase(), s.fr).toContain(a.answer)
      expect(a.warum, s.fr).toMatch(/männlich|weiblich|Mehrzahl/)
    }
    expect(n).toBeGreaterThan(300)
  })
})
