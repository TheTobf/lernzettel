import { describe, expect, it } from 'vitest'
import { createRequire } from 'node:module'
import { kursdaten } from './testdaten'
import { SITUATIONEN } from './content/ziele'
import { GRAMMATIK } from './content/grammatik'
import { STUFEN } from './content/konjugation'
import { antwortVon } from './quiz'
import { beispiele } from './satzbau'
import { mitArtikel, norm } from './text'

const d = kursdaten()
const saetze = [...d.sentences.values()]
const satzText = (i: (typeof saetze)[number]) => i.tokens.map((t) => t.s + (t.n ?? '')).join('')
const alle = (xs: string[]) => expect(xs, xs.slice(0, 12).join(' | ')).toEqual([])

describe('Wortschatz', () => {
  it('mindestens 1000 Wörter, Kennungen und Reihenfolge eindeutig, Reise-Block zuerst', () => {
    expect(d.words.length).toBeGreaterThanOrEqual(1000)
    expect(new Set(d.words.map((w) => w.id)).size).toBe(d.words.length)
    expect(d.words.map((w) => w.rank)).toEqual(d.words.map((_, i) => i + 1))
    const letztes = d.words.findLastIndex((w) => w.reise)
    expect(d.words.slice(0, letztes + 1).every((w) => w.reise)).toBe(true)
  })
  it('jedes Wort hat Bedeutung, Lautschrift und einen Satz, der es enthält', () => {
    alle(d.words.filter((w) => !w.meaningsDe.length || w.meaningsDe.some((m) => !m.trim()) || !w.laut || !w.sentenceIds.length).map((w) => w.id))
    alle(d.words.filter((w) => w.sentenceIds.some((id) => d.sentences.get(id)?.wordId !== w.id)).map((w) => w.id))
    alle(saetze.filter((s) => !s.tokens.some((t) => t.target) || !s.fr.includes(antwortVon(s))).map((s) => s.id))
  })
  it('kein Wort doppelt (gleiche Schreibung nur mit anderem Artikel oder anderer Wortart)', () => {
    const da = new Map<string, string>()
    alle(d.words.flatMap((w) => { const k = `${norm(mitArtikel(w))}|${w.pos}`; const x = da.get(k); da.set(k, w.id); return x ? [`${x} = ${w.id}`] : [] }))
  })
  it('jedes Nomen hat Artikel und Geschlecht, und beide passen zusammen', () => {
    const nomen = d.words.filter((w) => w.pos === 'Nomen')
    alle(nomen.filter((w) => w.artikel && !['le', 'la', 'l’', 'les', 'un', 'une', 'des', 'du', 'de la', 'de l’'].includes(w.artikel)).map((w) => `${w.id} ${w.artikel}`))
    alle(nomen.filter((w) => (w.artikel === 'le' && w.genus !== 'm') || (w.artikel === 'la' && w.genus !== 'f') || (w.artikel && !w.genus)).map((w) => w.id))
    alle(nomen.filter((w) => w.artikel === 'l’' && !/^[aeiouyhàâäéèêëîïôöûùüœ]/i.test(w.surface)).map((w) => w.id))
    alle(nomen.filter((w) => (w.artikel === 'le' || w.artikel === 'la') && /^[aeiouàâäéèêëîïôöûùüœ]/i.test(w.surface)).map((w) => mitArtikel(w)))
  })
  it('das Geschlecht stimmt mit dem freien Wörterbuch Lefff überein (von Hand geklärte Fälle ausgenommen)', () => {
    const lefff = createRequire(import.meta.url)('french-words-gender-lefff/dist/words.json') as Record<string, 'M' | 'F'>
    const geklaert = new Set(GENUS_GEKLAERT)
    alle(d.words.filter((w) => w.pos === 'Nomen' && w.genus && lefff[w.surface] && lefff[w.surface].toLowerCase() !== w.genus && !geklaert.has(w.surface)).map((w) => `${w.surface} ${w.genus}`))
  })
  it('französische Schreibweise: runde Apostrophe, schmaler Abstand vor ! ? ; und : ', () => {
    alle(saetze.filter((s) => /['´`]/.test(s.fr) || /[^\s\u202f]\s?[!?;](?!\u202f)/.test(s.fr.replace(/\u202f[!?;:]/g, ''))).map((s) => s.fr))
    alle(d.words.filter((w) => /['´`]/.test(w.surface)).map((w) => w.surface))
  })
  it('deutsche Übersetzung: ohne Reste aus der Vorlage und mit Satzzeichen', () => {
    alle(saetze.filter((s) => !/[.!?…]$/.test(s.de) || /[*_>|]/.test(s.de + s.fr + s.grammar) || /=/.test(s.de + s.fr) || /\s{2}/.test(s.de)).map((s) => `${s.id}: ${s.de}`))
  })
})

// „la mort“ (der Tod); Lefff führt nur „le mort“ (der Tote)
const GENUS_GEKLAERT = ['mort']

describe('Sätze zum Üben', () => {
  it('Wörter und Kacheln ergeben wieder genau den Satz', () => {
    alle(saetze.filter((s) => satzText(s) !== s.fr).map((s) => `${s.fr} ≠ ${satzText(s)}`))
    alle(saetze.filter((s) => s.chunks.join(' ') !== s.fr.replace(/\u00a0/g, ' ')).map((s) => `${s.fr} ≠ ${s.chunks.join(' ')}`))
  })
  it('kein Satz doppelt', () => { expect(new Set(saetze.map((s) => norm(s.fr))).size).toBe(saetze.length) })
})

describe('Inhalte passen zum Wortschatz', () => {
  it('jedes Schlüsselwort einer Situation gibt es im Reise-Block', () => {
    alle(SITUATIONEN.flatMap((s) => s.words.filter((w) => !d.byId.has(`w-${w}`)).map((w) => `${s.id}: ${w}`)))
    alle(SITUATIONEN.filter((s) => !s.minWords).flatMap((s) => s.words.filter((w) => !d.byId.get(`w-${w}`)!.reise).map((w) => `${s.id}: ${w}`)))
  })
  it('jede Grammatik-Lektion findet mindestens zwei Beispielsätze', () => {
    alle(GRAMMATIK.filter((l) => beispiele(l.muster, saetze, d.byId, new Set()).length < 2).map((l) => l.id))
  })
  it('jedes Verb der Trainer-Stufen ist mit allen Formen da', () => {
    const inf = new Map([...d.verben.values()].map((v) => [v.inf, v]))
    alle(STUFEN.flatMap((s) => s.verben.filter((v) => { const x = inf.get(v); return !x || [x.p, x.i, x.f, x.c].some((r) => r.length !== 6 || r.some((f) => !f)) }).map((v) => `${s.id}: ${v}`)))
  })
})
