import { describe, expect, it } from 'vitest'
import { abdeckung, hochrechnung, stufe, tageBis, tempo } from './coverage'
import type { CardState, Word } from './types'

const DAY = 86_400_000
const w = (rank: number, anteil = 1) => ({ id: `w${rank}`, rank, anteil, surface: `x${rank}` } as Word)
const karte = (refId: string, introducedAt: number) => ({ kind: 'vokabel', refId, reps: 1, introducedAt } as CardState)

describe('Abdeckung', () => {
  it('zählt die Anteile der gelernten Wörter und zeigt eine Spanne', () => {
    const words = [w(1, 5), w(2, 20), w(3, 30)]
    expect(abdeckung(words, new Set())).toEqual({ mid: 0, low: 0, high: 0 })
    const a = abdeckung(words, new Set(['w2', 'w3']))
    expect(a.mid).toBe(50)
    expect(a.low).toBeLessThan(a.mid)
    expect(a.high).toBeGreaterThan(a.mid)
    expect(abdeckung([w(1, 100)], new Set(['w1'])).high).toBeLessThan(100)
  })
  it('Stufen steigen mit der Abdeckung', () => { expect(new Set([10, 40, 60, 70, 90].map(stufe)).size).toBe(5) })
})

describe('Tempo & Hochrechnung', () => {
  const now = new Date(2026, 9, 14, 12).getTime()

  it('nimmt das Tageslimit, solange weniger als 3 Lerntage gemessen sind', () => {
    expect(tempo([], 6, now)).toEqual({ proTag: 6, gemessen: false })
    expect(tempo([karte('a', now - DAY)], 6, now).gemessen).toBe(false)
  })

  it('misst die echte Geschwindigkeit über die Lerntage', () => {
    const cards = Array.from({ length: 20 }, (_, i) => karte(`w${i}`, now - (i % 5) * DAY))
    const t = tempo(cards, 6, now)
    expect(t.gemessen).toBe(true)
    expect(t.proTag).toBe(4) // 20 Wörter über 5 Tage
  })

  it('Hochrechnung lernt in Kursreihenfolge weiter und verändert den Bestand nicht', () => {
    const words = Array.from({ length: 10 }, (_, i) => w(i + 1, 5))
    const learned = new Set(['w1', 'w2'])
    const h = hochrechnung(words, learned, 2, 3) // +6 Wörter → w3…w8
    expect(h.woerter).toBe(8)
    expect(learned.size).toBe(2)
    expect(h.abdeckung.mid).toBeGreaterThan(abdeckung(words, learned).mid)
    expect(hochrechnung(words, learned, 0, 100).woerter).toBe(2)
  })

  it('Tage bis zur Reise: heute zählt als 0, vorbei oder leer ergibt nichts', () => {
    expect(tageBis('2026-10-14', now)).toBe(0)
    expect(tageBis('2026-10-24', now)).toBe(10)
    expect(tageBis('2027-04-01', now)).toBe(169) // über die Zeitumstellung hinweg
    expect(tageBis('2026-10-13', now)).toBeUndefined()
    expect(tageBis('', now)).toBeUndefined()
  })
})
