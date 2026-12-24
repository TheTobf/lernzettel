import { describe, expect, it } from 'vitest'
import { createRequire } from 'node:module'
import { kursdaten } from './testdaten'
import { DEUTSCH } from './content/konjugation'
import { formenFuer, klingtGleich, optionsFor, passeCompose, pickRound, stageProgress, STUFEN, unlockedStages, type Form } from './verben'
import { State } from './srs'
import { rng } from './quiz'
import type { CardState } from './types'

const d = kursdaten()
const stufe = (id: (typeof STUFEN)[number]['id']) => formenFuer(id, d.verben.values())
const form = (id: string) => STUFEN.flatMap((s) => stufe(s.id)).find((f) => f.id === id)!
const karte = (id: string, state = State.Review, due = Date.now() + 9e8): CardState => ({ id: `form:${id}`, kind: 'form', refId: id, due, state, stability: 5, difficulty: 5, elapsed_days: 0, scheduled_days: 5, learning_steps: 0, reps: 3, lapses: 0 })

describe('Verbformen', () => {
  it('stimmen für alle Trainer-Verben mit dem freien Wörterbuch Lefff überein', () => {
    const L = createRequire(import.meta.url)('french-verbs-lefff/dist/conjugations.json') as Record<string, Record<string, string[]>>
    const falsch: string[] = []
    for (const inf of new Set(STUFEN.flatMap((s) => s.verben))) {
      const v = [...d.verben.values()].find((x) => x.inf === inf)!
      for (const [k, l] of [['p', 'P'], ['i', 'I'], ['f', 'F'], ['c', 'C']] as const)
        v[k].forEach((f, i) => { if (L[inf]?.[l]?.[i] && L[inf][l][i] !== f && !(inf === 'pouvoir' && f === 'peux')) falsch.push(`${inf} ${k}${i}: ${f} ≠ ${L[inf][l][i]}`) })
    }
    expect(falsch).toEqual([])
  })
  it('je wird vor Vokal und stummem h zu j’', () => {
    expect(form('p:avoir:0').voll).toBe('j’ai')
    expect(form('p:habiter:0').voll).toBe('j’habite')
    expect(form('p:être:0').voll).toBe('je suis')
  })
  it('Passé composé: haben oder sein, Partizip angeglichen', () => {
    expect(form('pc:faire:3')).toMatchObject({ voll: 'nous avons fait', de: 'wir haben gemacht' })
    expect(form('pc:aller:2')).toMatchObject({ voll: 'elle est allée', de: 'sie ist gegangen' })
    expect(form('pc:aller:0').auch).toEqual(['suis allé', 'suis allée'])
    expect(passeCompose({ hilfsverb: 'être', partizip: 'assis' }, 5).form).toBe('sont assis')
  })
  it('jede Form hat eine deutsche Entsprechung', () => {
    for (const s of STUFEN) for (const f of stufe(s.id)) { expect(DEUTSCH[f.inf], f.inf).toBeDefined(); expect(f.de, f.id).not.toMatch(/undefined|^$/) }
  })
})

describe('Trainer', () => {
  it('4 verschiedene Antworten, die richtige dabei; beim Hören nichts, was gleich klingt', () => {
    for (const s of STUFEN) {
      const pool = stufe(s.id)
      for (const f of pool) for (const modus of ['form', 'voll'] as const) {
        const o = optionsFor(f, pool, modus, rng(f.person))
        expect(o.map((x) => x.id), f.id).toContain(f.id)
        expect(o.length, `${f.id} ${modus}`).toBeGreaterThanOrEqual(modus === 'voll' ? 3 : 4)
        expect(new Set(o.map((x) => x[modus])).size).toBe(o.length)
        if (modus === 'voll') o.forEach((a: Form, i) => o.slice(i + 1).forEach((b) => expect(klingtGleich(a, b), `${a.voll} / ${b.voll}`).toBe(false)))
      }
    }
  })
  it('gleich klingende Formen werden erkannt', () => {
    expect(klingtGleich(form('p:parler:2'), form('p:parler:5'))).toBe(true)   // il parle / ils parlent
    expect(klingtGleich(form('p:être:2'), form('p:être:5'))).toBe(false)      // il est / ils sont
    expect(klingtGleich(form('p:aimer:2'), form('p:aimer:5'))).toBe(false)    // il aime / ils‿aiment
  })
  it('nächste Stufe öffnet bei 80 %', () => {
    const alle = Object.fromEntries(STUFEN.map((s) => [s.id, 0])) as Record<(typeof STUFEN)[number]['id'], number>
    expect([...unlockedStages(alle)]).toEqual(['grund'])
    expect(unlockedStages({ ...alle, grund: 0.8 }).has('er')).toBe(true)
    expect(unlockedStages({ ...alle, grund: 0.79 }).has('er')).toBe(false)
    const f = stufe('grund')
    expect(stageProgress(f, new Map(f.slice(0, 12).map((x) => [x.id, karte(x.id)])))).toMatchObject({ mastered: 12, total: 48, ratio: 0.25 })
  })
  it('Runde: fällige zuerst, dann höchstens 6 neue in Lernreihenfolge', () => {
    const f = stufe('grund')
    const cards = new Map([[f[10].id, karte(f[10].id, State.Learning, Date.now() - 1000)]])
    const r = pickRound(f, cards, 12, 6)
    expect(r[0].id).toBe(f[10].id)
    expect(r.slice(1).map((x) => x.id)).toEqual(f.slice(0, 6).map((x) => x.id))
  })
})
