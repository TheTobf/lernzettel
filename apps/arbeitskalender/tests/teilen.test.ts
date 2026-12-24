import { describe, expect, it } from 'vitest'
import { plusTage, tageVonBis } from '../src/kern/datum.ts'
import { neuerJob, STIFTFARBEN, type Eintrag, type FremderPlan, type Tag, type Vorlage } from '../src/kern/modell.ts'
import { alsTage, entpackePlan, packePlan, planZumTeilen } from '../src/kern/teilen.ts'

const vorlagen: Vorlage[] = [
  { id: 'F', jobId: 'a', art: 'arbeit', name: 'Früh', kuerzel: 'F', farbe: 'sonne', von: 360, bis: 840, pause: 30, reihe: 0 },
  { id: 'S', jobId: 'a', art: 'arbeit', name: 'Spät', kuerzel: 'S', farbe: 'koralle', von: 840, bis: 1320, pause: 30, reihe: 1 },
]
let nr = 0
const e = (x: Partial<Eintrag>): Eintrag => ({ id: `e${nr++}`, jobId: 'a', art: 'arbeit', vorlageId: 'F', von: 360, bis: 840, pause: 30, ...x })
const tag = (datum: string, eintraege: Eintrag[], rest: Partial<Tag> = {}): [string, Tag] => [datum, { datum, eintraege, geaendert: 0, ...rest }]
const auswahl = { planId: 'abc123def456', name: 'Mia', land: 'BB' as const, stand: '2026-12-24', von: '2027-01-01', bis: '2027-01-31', urlaubZeigen: true }
const jobs = [{ ...neuerJob('a', 'Klinik'), lohn: { art: 'stunde' as const, cent: 1777 } }]

describe('Plan teilen', () => {
  const tage = new Map([
    tag('2027-01-04', [e({})], { notiz: 'GEHEIMNOTIZ' }),
    tag('2027-01-05', [e({ vorlageId: 'S', von: 840, bis: 1320, tausch: 'GEHEIMTAUSCH' })]),
    tag('2027-01-06', [e({ art: 'krank' })]),
    tag('2027-01-07', [e({ art: 'urlaub', vorlageId: null, von: null, bis: null })]),
    tag('2027-01-08', [e({ art: 'frei', vorlageId: null, von: null, bis: null })]),
    tag('2027-01-09', [e({}), e({ vorlageId: null, von: 1080, bis: 1200 })]),
  ])
  const plan = planZumTeilen(auswahl, tage, vorlagen, jobs)
  it('hin und zurück bleibt alles gleich', () => {
    const r = entpackePlan(packePlan(plan))
    expect(r).toEqual({ ok: true, plan })
  })
  it('krank wird „frei“, Urlaub nur auf Wunsch gezeigt', () => {
    const art = (d: number, p = plan) => p.tage[d - 1]?.art
    expect([art(4), art(6), art(7), art(8), art(1)]).toEqual(['arbeit', 'frei', 'urlaub', 'frei', 'leer'])
    expect(art(7, planZumTeilen({ ...auswahl, urlaubZeigen: false }, tage, vorlagen, jobs))).toBe('frei')
    expect(JSON.stringify(plan)).not.toMatch(/krank/i)
  })
  it('enthält weder Lohn, Notizen, Tausch noch Pausen', () => {
    const text = JSON.stringify(plan)
    expect(text).not.toMatch(/GEHEIM|1777|pause|lohn|notiz/i)
    expect(Object.keys(plan).sort()).toEqual(['id', 'land', 'name', 'stand', 'start', 'tage'])
  })
  it('zwei Schichten an einem Tag', () => {
    const t = plan.tage[8]
    expect(t?.art === 'arbeit' && t.schichten.map((s) => [s.name, s.von, s.bis])).toEqual([['Früh', 360, 840], ['Arbeit', 1080, 1200]])
  })
  it('bei mehreren Jobs steht der Job dabei', () => {
    const p = planZumTeilen(auswahl, tage, vorlagen, [...jobs, neuerJob('b', 'Café')])
    const t = p.tage[3]
    expect(t?.art === 'arbeit' && t.schichten[0]?.name).toBe('Früh, Klinik')
  })
  it('ein ganzes Schichtjahr passt in einen kurzen Link', () => {
    const jahr = new Map(tageVonBis('2027-01-01', '2027-12-31').flatMap((d, i) => (i % 6 < 4 ? [tag(d, [i % 6 < 2 ? e({}) : e({ vorlageId: 'S', von: 840, bis: 1320 })])] : [])))
    const monat = packePlan(plan)
    const ganz = packePlan(planZumTeilen({ ...auswahl, bis: '2027-12-31' }, jahr, vorlagen, jobs))
    expect(monat.length).toBeLessThan(300)
    expect(ganz.length).toBeLessThan(400)
    expect(ganz).toMatch(/^[A-Za-z0-9_-]+$/)
  })
  it('viele verschiedene Zeiten (mehr als 62) gehen auch', () => {
    const viele: FremderPlan = {
      id: 'planviele1', name: '', land: 'BY', stand: '2027-01-01', start: '2027-01-01',
      tage: Array.from({ length: 200 }, (_, i) => ({ art: 'arbeit' as const, schichten: [{ name: `Dienst ${i}`, kuerzel: 'D', farbe: STIFTFARBEN[i % 14]!, von: i, bis: 1000 + i }] })),
    }
    expect(entpackePlan(packePlan(viele))).toEqual({ ok: true, plan: viele })
  })
  it('Umlaute, Sonderzeichen und leerer Name', () => {
    const p: FremderPlan = { ...plan, name: 'Şükrü & Zoë <b>', tage: [{ art: 'arbeit', schichten: [{ name: 'Küche „Früh“ 😀', kuerzel: 'Ü1', farbe: 'beere', von: 0, bis: 1439 }] }] }
    expect(entpackePlan(packePlan(p))).toEqual({ ok: true, plan: p })
  })
})

describe('fremde Links prüfen', () => {
  const gut = packePlan({ id: 'abcd1234', name: 'X', land: 'BE', stand: '2027-01-01', start: '2027-01-01', tage: [{ art: 'frei' }] })
  it('abgeschnitten, verändert, zu neu, Unsinn', () => {
    expect(entpackePlan(gut.slice(0, -3))).toEqual({ ok: false, grund: 'unvollstaendig' })
    expect(entpackePlan('')).toEqual({ ok: false, grund: 'unvollstaendig' })
    expect(entpackePlan(`2${gut.slice(1)}`)).toEqual({ ok: false, grund: 'zuneu' })
    expect(entpackePlan('Hallo Welt, das ist kein Plan')).toEqual({ ok: false, grund: 'unlesbar' })
    expect(entpackePlan('1'.repeat(30_000))).toEqual({ ok: false, grund: 'unlesbar' })
    expect(entpackePlan(`  ${gut}\n`).ok).toBe(true)
  })
  it('zufällig veränderte Links stürzen nie ab', () => {
    let z = 42
    const zufall = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648
    for (let i = 0; i < 500; i++) {
      const c = [...gut]
      for (let n = 0; n < 3; n++) c[Math.floor(zufall() * c.length)] = 'AZaz09-_'[Math.floor(zufall() * 8)]!
      expect(typeof entpackePlan(c.join('')).ok).toBe('boolean')
    }
  })
  it('falsche Inhalte werden abgelehnt, auch wenn die Prüfzeichen stimmen', () => {
    const basis: FremderPlan = { id: 'abcd1234', name: '', land: 'BB', stand: '2027-01-01', start: '2027-01-01', tage: [] }
    const mit = (x: object) => entpackePlan(packePlan({ ...basis, ...x } as FremderPlan)).ok
    expect(mit({})).toBe(true)
    expect(mit({ id: '<script>' })).toBe(false)
    expect(mit({ tage: [{ art: 'arbeit', schichten: [{ name: 'A', kuerzel: 'A', farbe: 'sonne', von: 5000, bis: 0 }] }] })).toBe(false)
    expect(mit({ tage: [{ art: 'arbeit', schichten: [{ name: 'A', kuerzel: 'A', farbe: 'gibtsnicht', von: 0, bis: 60 }] }] })).toBe(false)
    expect(mit({ tage: Array.from({ length: 900 }, () => ({ art: 'frei' })) })).toBe(false)
  })
  it('unsichtbare Zeichen und überlange Texte werden gekürzt', () => {
    const r = entpackePlan(packePlan({ id: 'abcd1234', name: `\u202e${'x'.repeat(200)}`, land: 'BB', stand: '2027-01-01', start: '2027-01-01', tage: [] }))
    expect(r.ok && r.plan.name).toBe('x'.repeat(39))
  })
})

describe('fremden Plan anzeigen', () => {
  it('wird zu Tagen und Vorlagen für dasselbe Monatsblatt', () => {
    const s = { name: 'Früh', kuerzel: 'F', farbe: 'sonne' as const, von: 360, bis: 840 }
    const a = alsTage({ id: 'p', name: '', land: 'BB', stand: '2027-01-01', start: '2027-01-30', tage: [{ art: 'arbeit', schichten: [s] }, { art: 'leer' }, { art: 'arbeit', schichten: [s, { ...s, von: 900, bis: 1000 }] }, { art: 'urlaub' }] })
    expect([...a.tage.keys()]).toEqual(['2027-01-30', '2027-02-01', '2027-02-02'])
    expect(a.vorlagen).toHaveLength(2)
    expect(a.bis).toBe(plusTage('2027-01-30', 3))
  })
})
