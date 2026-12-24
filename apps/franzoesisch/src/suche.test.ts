import { describe, expect, it } from 'vitest'
import { sucheWoerter } from './suche'
import { huellkurve, shadowSaetze } from './shadowing'
import type { Sentence, Word } from './types'

const wort = (id: string, rank: number, surface: string, de: string[], extra: Partial<Word> = {}): Word =>
  ({ id, rank, lesson: 1, anteil: 0, surface, pos: 'Nomen', meaningsDe: de, sentenceIds: [`s${id}`], ...extra })
const W = [
  wort('1', 1, 'eau', ['Wasser'], { artikel: 'l’', genus: 'f' }), wort('2', 2, 'manger', ['essen'], { pos: 'Verb' }),
  wort('3', 3, 'hôtel', ['Hotel'], { artikel: 'l’', genus: 'm' }), wort('4', 4, 'sœur', ['Schwester'], { artikel: 'la', genus: 'f' }),
  wort('5', 5, 'repas', ['Essen, Mahlzeit'], { artikel: 'le', genus: 'm' }),
]

describe('Wortsuche', () => {
  it('findet auf Deutsch und Französisch, auch ohne Akzente und mit Artikel', () => {
    for (const [q, id] of [['wasser', '1'], ['eau', '1'], ["l'eau", '1'], ['hotel', '3'], ['hôtel', '3'], ['soeur', '4'], ['la sœur', '4'], ['mahl', '5']])
      expect(sucheWoerter(W, q)[0]?.id, q).toBe(id)
  })
  it('exakte Treffer vor Teiltreffern', () => { expect(sucheWoerter(W, 'essen').map((w) => w.id)).toEqual(['2', '5']) })
  it('leer und unsinnig', () => { expect(sucheWoerter(W, '  ')).toEqual([]); expect(sucheWoerter(W, 'xyzq')).toEqual([]) })
})

describe('Nachsprechen', () => {
  it('Hüllkurve ohne Stille am Rand, auf 1 gebracht', () => {
    const k = huellkurve(new Float32Array([0, 0, 0.5, -1, 0.5, 0, 0]), 3)
    expect(k).toHaveLength(3)
    expect(Math.max(...k)).toBe(1)
  })
  it('Runde: gelernte zuerst, sortiert nach Länge', () => {
    const satz = (id: string, fr: string) => ({ id, fr }) as unknown as Sentence
    const sentences = new Map([['s1', satz('s1', 'De l’eau, s’il vous plaît.')], ['s2', satz('s2', 'On mange ?')], ['s3', satz('s3', 'L’hôtel est là.')]])
    const r = shadowSaetze(W.slice(0, 3), sentences, new Set(['3']), 2, () => 0.5)
    expect(r).toHaveLength(2)
    expect(r.map((s) => s.id)).toContain('s3')
    expect(r[0].fr.length).toBeLessThanOrEqual(r[1].fr.length)
  })
})
