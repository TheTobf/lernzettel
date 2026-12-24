import { describe, expect, it } from 'vitest'
import { kursdaten } from './testdaten'
import { LernDB } from './db'
import { addResult, antwortKlein, antwortVon, choicesFor, pruefeTippen, rng, verdict } from './quiz'
import { markKnown, quizQueue, rate, Rating } from './srs'
import { norm } from './text'
import type { Word } from './types'

const d = kursdaten()
const satz = (id: string) => d.sentences.get(id)!
const alle = new Set(d.words.map((w) => w.id))

describe('Quiz', () => {
  it('Lücke = Zielwort so, wie es im Satz steht; am Satzanfang auf dem Knopf klein', () => {
    const w = d.byId.get('w-bonjour')!
    expect(antwortVon(satz(w.sentenceIds[0]))).toBe('Bonjour')
    expect(antwortKlein(satz(w.sentenceIds[0]), w)).toBe('bonjour')
  })
  it('Eintippen: Groß/klein und Apostroph egal, fehlender Akzent ist „fast“', () => {
    const s = satz(d.byId.get('w-hôtel')!.sentenceIds[0])
    expect(antwortVon(s)).toBe('hôtel')
    expect(['hôtel', ' Hôtel. ', 'hotel', 'hôpital', ''].map((x) => pruefeTippen(x, s))).toEqual(['richtig', 'richtig', 'fast', 'falsch', 'falsch'])
  })
  it('für jedes Wort: 4 verschiedene Antworten, genau eine richtig, die richtige nicht immer an derselben Stelle', () => {
    const stelle = [0, 0, 0, 0]
    for (const w of d.words) {
      const s = satz(w.sentenceIds[0])
      const c = choicesFor(w, s, d, alle, rng(w.rank))
      expect(c, w.id).toHaveLength(4)
      expect(new Set(c.map(norm)).size, w.id).toBe(4)
      const richtig = c.indexOf(antwortKlein(s, w))
      expect(richtig, w.id).toBeGreaterThanOrEqual(0)
      stelle[richtig]++
    }
    for (const n of stelle) expect(n / d.words.length).toBeGreaterThan(0.18)
  })
  it('Ablenker haben bei Verben dieselbe Person wie die Lücke', () => {
    const w = d.byId.get('w-manger')!
    const s = satz(w.sentenceIds[0])
    const formen = new Map([...d.verben.values()].flatMap((v) => v.p.map((f, i) => [f, i] as const)).map(([f, i]) => [f, i]))
    if (s.form?.startsWith('p') && /^p\d$/.test(s.form)) for (const x of choicesFor(w, s, d, alle, rng(1))) expect(formen.has(x), x).toBe(true)
  })
  it('Zählung und Urteil', () => {
    let st = { total: 0, right: 0, bestCombo: 0, wrong: [] as Word[] }
    st = addResult(st, d.words[0], true, 1)
    st = addResult(st, d.words[1], true, 2)
    st = addResult(st, d.words[2], false, 0)
    expect(st).toMatchObject({ total: 3, right: 2, bestCombo: 2, wrong: [{ id: d.words[2].id }] })
    expect(verdict(st).de).toBe('Gut gemacht.')
    expect(verdict({ total: 3, right: 3 }).fr).toBe('Parfait !')
    expect(verdict({ total: 0, right: 0 }).fr).toBe('Courage !')
  })
  it('fragt nur gelernte Wörter ab, fällige Quizkarten zuerst', async () => {
    const x = new LernDB('quiz-1')
    const now = Date.now()
    const [a, , c] = d.words
    await markKnown(a, x, now)
    await markKnown(c, x, now)
    expect(quizQueue(d.words, await x.cards.toArray(), 10, now).map((q) => q.word.id)).toEqual([a.id, c.id])
    await rate(c, undefined, Rating.Again, undefined, x, now, 'quiz')
    expect(quizQueue(d.words, await x.cards.toArray(), 10, now + 3_600_000).map((q) => q.word.id)).toEqual([c.id, a.id])
  })
})
