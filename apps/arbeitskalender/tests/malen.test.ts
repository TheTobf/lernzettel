import { describe, expect, it } from 'vitest'
import { feiertagSuche } from '../src/kern/feiertage.ts'
import { kopiereWoche, male, radiere, strichRichtung, wendeMusterAn } from '../src/kern/malen.ts'
import type { Tag, Vorlage } from '../src/kern/modell.ts'

const v = (id: string, x: Partial<Vorlage> = {}): Vorlage => ({ id, jobId: 'a', art: 'arbeit', name: id, kuerzel: id, farbe: 'sonne', von: 360, bis: 840, pause: 30, reihe: 0, ...x })
const frueh = v('F')
const spaet = v('S', { von: 840, bis: 1320 })
const cafe = v('C', { jobId: 'b', von: 1020, bis: 1200, pause: 0 })
const ohne = { jobId: null, von: null, bis: null, pause: 0 }
const urlaub = v('U', { art: 'urlaub', ...ohne })
const krank = v('K', { art: 'krank', ...ohne })
const frei = v('X', { art: 'frei', ...ohne })
const D = '2027-01-15'
const bau = (...stifte: Vorlage[]): Tag | undefined => stifte.reduce<Tag | undefined>((t, s) => male(t, D, s, 'setzen', 'a') ?? undefined, undefined)
const kurz = (t: Tag | null | undefined) => t?.eintraege.map((e) => `${e.jobId}:${e.art}:${e.vorlageId}`) ?? []

describe('malen', () => {
  it('leerer Tag bekommt die Schicht mit Zeiten und Pause', () => {
    const t = bau(frueh)
    expect(t?.eintraege).toHaveLength(1)
    expect(t?.eintraege[0]).toMatchObject({ jobId: 'a', art: 'arbeit', vorlageId: 'F', von: 360, bis: 840, pause: 30 })
  })
  it('eine andere Schicht ersetzt die alte, eine Schicht vom zweiten Job kommt dazu', () => {
    expect(kurz(bau(frueh, spaet))).toEqual(['a:arbeit:S'])
    expect(kurz(bau(frueh, cafe))).toEqual(['a:arbeit:F', 'b:arbeit:C'])
    expect(kurz(bau(frueh, cafe, spaet))).toEqual(['a:arbeit:S', 'b:arbeit:C'])
  })
  it('zweimal derselbe Stift nimmt wieder weg', () => {
    const t = bau(frueh)
    expect(strichRichtung(undefined, frueh)).toBe('setzen')
    expect(strichRichtung(t, frueh)).toBe('wegnehmen')
    expect(strichRichtung(t, spaet)).toBe('setzen')
    expect(male(t, D, frueh, 'wegnehmen', 'a')).toBeNull()
  })
  it('krank legt sich über die Schicht und gibt sie beim Wegnehmen zurück', () => {
    const t = bau(frueh, krank)!
    expect(t.eintraege[0]).toMatchObject({ art: 'krank', vorlageId: 'F', von: 360 })
    expect(strichRichtung(t, krank)).toBe('wegnehmen')
    expect(kurz(male(t, D, krank, 'wegnehmen', 'a'))).toEqual(['a:arbeit:F'])
  })
  it('krank gilt für alle Jobs, auf Wunsch nur für einen', () => {
    const t = bau(frueh, cafe)!
    expect(kurz(male(t, D, krank, 'setzen', 'a'))).toEqual(['a:krank:F', 'b:krank:C'])
    expect(kurz(male(t, D, urlaub, 'setzen', 'a', 'b'))).toEqual(['a:arbeit:F', 'b:urlaub:C'])
  })
  it('Urlaub auf leeren Tag, danach krank: wechselt, statt doppelt zu zählen', () => {
    const t = bau(urlaub, krank)!
    expect(kurz(t)).toEqual(['a:krank:K'])
    expect(male(t, D, krank, 'wegnehmen', 'a')).toBeNull()
  })
  it('Schicht über Urlaub macht wieder einen Arbeitstag', () => {
    expect(kurz(bau(urlaub, frueh))).toEqual(['a:arbeit:F'])
  })
  it('Notiz, Symbol, Tausch und Gestempeltes überleben', () => {
    const t = bau(frueh)!
    t.notiz = 'Zahnarzt 16 Uhr'
    t.eintraege[0]!.tausch = 'Alex'
    t.eintraege[0]!.ist = { von: 1, bis: 2, pausen: [] }
    const neu = male(t, D, spaet, 'setzen', 'a')!
    expect(neu.notiz).toBe('Zahnarzt 16 Uhr')
    expect(neu.eintraege[0]).toMatchObject({ vorlageId: 'S', tausch: 'Alex', ist: { von: 1, bis: 2 } })
    expect(radiere(t)).toMatchObject({ notiz: 'Zahnarzt 16 Uhr', eintraege: [] })
    expect(radiere(bau(frueh))).toBeNull()
    expect(t.eintraege[0]?.vorlageId).toBe('F') // das Original bleibt unverändert
  })
})

describe('Wochenmuster', () => {
  const bb = feiertagSuche('BB')
  const alle = [frueh, spaet, urlaub, krank, frei]
  const F5 = ['F', 'F', 'F', 'F', 'F', null, null]
  const S5 = ['S', 'S', 'S', 'S', 'S', null, null]
  const auftrag = { felder: F5 as (string | null)[], start: '2027-01-04', von: '2027-01-04', bis: '2027-01-31', feiertageAuslassen: true, vorhandenes: 'ersetzen' as const }
  it('Mo–Fr Früh in vier Wochen', () => {
    const e = wendeMusterAn(auftrag, new Map(), alle, 'a', bb)
    expect(e.schichten).toBe(20)
    expect(e.tage.has('2027-01-09')).toBe(false)
    expect(kurz(e.tage.get('2027-01-29'))).toEqual(['a:arbeit:F'])
  })
  it('jede zweite Woche Spät', () => {
    const e = wendeMusterAn({ ...auftrag, felder: [...F5, ...S5] }, new Map(), alle, 'a', bb)
    const w = (d: string) => e.tage.get(d)?.eintraege[0]?.vorlageId
    expect([w('2027-01-04'), w('2027-01-11'), w('2027-01-18'), w('2027-01-25')]).toEqual(['F', 'S', 'F', 'S'])
  })
  it('Rhythmus, der nicht in Wochen aufgeht: 4 Tage Arbeit, 2 frei', () => {
    const e = wendeMusterAn({ ...auftrag, felder: ['F', 'F', 'S', 'S', null, null], bis: '2027-01-15' }, new Map(), alle, 'a', bb)
    expect([...e.tage.keys()]).toEqual(['04', '05', '06', '07', '10', '11', '12', '13'].map((t) => `2027-01-${t}`))
  })
  it('beginnt der Zeitraum mitten im Muster, stimmt die Lage trotzdem', () => {
    const e = wendeMusterAn({ ...auftrag, felder: [...F5, ...S5], von: '2027-01-13', bis: '2027-01-13' }, new Map(), alle, 'a', bb)
    expect(e.tage.get('2027-01-13')?.eintraege[0]?.vorlageId).toBe('S')
    const davor = wendeMusterAn({ ...auftrag, felder: [...F5, ...S5], von: '2026-12-30', bis: '2026-12-30' }, new Map(), alle, 'a', bb)
    expect(davor.tage.get('2026-12-30')?.eintraege[0]?.vorlageId).toBe('S')
  })
  it('lässt Feiertage aus', () => {
    const e = wendeMusterAn({ ...auftrag, start: '2026-12-28', von: '2026-12-28', bis: '2027-01-03' }, new Map(), alle, 'a', bb)
    expect(e).toMatchObject({ schichten: 4, feiertage: 1 })
    expect(e.tage.has('2027-01-01')).toBe(false)
    expect(wendeMusterAn({ ...auftrag, start: '2026-12-28', von: '2026-12-28', bis: '2027-01-03', feiertageAuslassen: false }, new Map(), alle, 'a', bb).schichten).toBe(5)
  })
  it('Urlaub bleibt Urlaub, bekommt aber die geplanten Stunden', () => {
    const da = new Map([['2027-01-05', male(undefined, '2027-01-05', urlaub, 'setzen', 'a')!]])
    const e = wendeMusterAn({ ...auftrag, bis: '2027-01-08' }, da, alle, 'a', bb)
    expect(e.tage.get('2027-01-05')?.eintraege).toHaveLength(1)
    expect(e.tage.get('2027-01-05')?.eintraege[0]).toMatchObject({ art: 'urlaub', von: 360, bis: 840, vorlageId: 'F' })
    expect(e.schichten).toBe(4)
  })
  it('„behalten“ lässt Belegtes stehen, „ersetzen“ räumt auch freie Mustertage', () => {
    const da = new Map([['2027-01-05', bau(spaet)!], ['2027-01-09', bau(spaet)!]])
    const b = wendeMusterAn({ ...auftrag, bis: '2027-01-10', vorhandenes: 'behalten' }, da, alle, 'a', bb)
    expect(b).toMatchObject({ schichten: 4, behalten: 1 })
    expect(b.tage.has('2027-01-05')).toBe(false)
    const e = wendeMusterAn({ ...auftrag, bis: '2027-01-10' }, da, alle, 'a', bb)
    expect(kurz(e.tage.get('2027-01-05'))).toEqual(['a:arbeit:F'])
    expect(e.tage.get('2027-01-09')).toBeNull()
  })
  it('Gestempeltes wird nie überschrieben', () => {
    const t = bau(spaet)!
    t.eintraege[0]!.ist = { von: 1, bis: 2, pausen: [] }
    const e = wendeMusterAn({ ...auftrag, bis: '2027-01-08' }, new Map([['2027-01-05', t]]), alle, 'a', bb)
    expect(e.tage.get('2027-01-05')).toBe(t)
  })
  it('leeres Muster oder verdrehter Zeitraum tun nichts', () => {
    expect(wendeMusterAn({ ...auftrag, felder: [] }, new Map(), alle, 'a', bb).tage.size).toBe(0)
    expect(wendeMusterAn({ ...auftrag, bis: '2026-01-01' }, new Map(), alle, 'a', bb).tage.size).toBe(0)
  })
})

describe('Woche kopieren', () => {
  it('überträgt Schichten, nicht Tausch, Notizen oder Gestempeltes', () => {
    const t = bau(frueh)!
    t.notiz = 'privat'
    t.eintraege[0]!.tausch = 'Alex'
    t.eintraege[0]!.ist = { von: 1, bis: 2, pausen: [] }
    const k = kopiereWoche('2027-01-11', '2027-01-18', new Map([['2027-01-15', t]]))
    const ziel = k.get('2027-01-22')!
    expect(ziel.notiz).toBeUndefined()
    expect(ziel.eintraege[0]).toMatchObject({ art: 'arbeit', vorlageId: 'F', von: 360 })
    expect(ziel.eintraege[0]?.tausch).toBeUndefined()
    expect(ziel.eintraege[0]?.ist).toBeUndefined()
    expect(ziel.eintraege[0]?.id).not.toBe(t.eintraege[0]?.id)
    expect(k.get('2027-01-18')).toBeNull()
  })
  it('krank in der Quelle wird als geplante Schicht übernommen, leerer Urlaub nicht', () => {
    const q = new Map([['2027-01-11', bau(frueh, krank)!], ['2027-01-12', bau(urlaub)!], ['2027-01-13', bau(frei)!]])
    const k = kopiereWoche('2027-01-11', '2027-01-18', q)
    expect(kurz(k.get('2027-01-18'))).toEqual(['a:arbeit:F'])
    expect(k.get('2027-01-19')).toBeNull()
    expect(kurz(k.get('2027-01-20'))).toEqual(['a:frei:X'])
  })
  it('auf sich selbst kopieren tut nichts', () => {
    expect(kopiereWoche('2027-01-11', '2027-01-11', new Map()).size).toBe(0)
  })
})
