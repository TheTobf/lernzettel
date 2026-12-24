import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  ausTagNr, istDatum, kalenderwoche, letzterVon, montagVon, monatPlus, monateZwischen, plusTage, tageImMonat, tageZwischen, tagNr, wochenDesMonats, wochentag,
} from '../src/kern/datum.ts'
import { berlinVersatz, beruehrteTage, minutenAnTagen, minutenImFenster, ortszeit, schichtSpanne, spannenMinuten, zeitpunkt } from '../src/kern/zeit.ts'

const lies = (name: string) => JSON.parse(readFileSync(new URL(`./referenz/${name}.json`, import.meta.url), 'utf8'))

describe('Kalendertage', () => {
  it('rechnet über Monats-, Jahres- und Schaltgrenzen', () => {
    expect(plusTage('2026-12-31', 1)).toBe('2027-01-01')
    expect(plusTage('2028-02-28', 1)).toBe('2028-02-29')
    expect(plusTage('2027-03-01', -1)).toBe('2027-02-28')
    expect(tageZwischen('2026-12-24', '2027-01-01')).toBe(8)
    expect(tageImMonat('2028-02')).toBe(29)
    expect(letzterVon('2027-04')).toBe('2027-04-30')
    expect(ausTagNr(tagNr('2027-06-15'))).toBe('2027-06-15')
  })
  it('kennt Wochentage (0 = Montag)', () => {
    expect(wochentag('2026-12-24')).toBe(3) // Heiligabend 2026 ist ein Donnerstag
    expect(wochentag('2027-01-01')).toBe(4)
    expect(montagVon('2027-01-01')).toBe('2026-12-28')
    expect(montagVon('2027-01-04')).toBe('2027-01-04')
  })
  it('zählt Monate vor und zurück', () => {
    expect(monatPlus('2026-12', 1)).toBe('2027-01')
    expect(monatPlus('2027-01', -1)).toBe('2026-12')
    expect(monatPlus('2027-01', -13)).toBe('2025-12')
    expect(monateZwischen('2026-11', '2027-02')).toBe(3)
  })
  it('stimmt bei Kalenderwochen mit der Vergleichsliste überein', () => {
    for (const [d, kw, jahr, tag] of lies('kw')) {
      expect([d, kalenderwoche(d), wochentag(d)]).toEqual([d, { kw, jahr }, tag])
    }
  })
  it('legt Monatsblätter mit vollen Wochen an', () => {
    const jan = wochenDesMonats('2027-01')
    expect(jan).toHaveLength(5)
    expect(jan[0]?.[0]).toBe('2026-12-28')
    expect(jan.at(-1)?.at(-1)).toBe('2027-01-31')
    expect(wochenDesMonats('2027-02')).toHaveLength(4) // Februar 2027 beginnt an einem Montag
    expect(wochenDesMonats('2027-05')).toHaveLength(6)
    for (const w of jan) expect(w).toHaveLength(7)
  })
  it('erkennt ungültige Daten', () => {
    expect(istDatum('2027-02-29')).toBe(false)
    expect(istDatum('2028-02-29')).toBe(true)
    expect(istDatum('2027-13-01')).toBe(false)
    expect(istDatum('24.12.2026')).toBe(false)
    expect(istDatum(null)).toBe(false)
  })
})

describe('deutsche Ortszeit', () => {
  it('stimmt mit der Zeitzonen-Datenbank überein (2025–2040, dicht um die Umstellungen)', () => {
    for (const [ms, datum, minuten] of lies('zeit').punkte) expect([ms, ortszeit(ms)]).toEqual([ms, { datum, minuten }])
  })
  it('rechnet Schichtdauern wie die Zeitzonen-Datenbank', () => {
    for (const [d, von, bis, dauer] of lies('zeit').schichten) {
      expect([d, von, bis, spannenMinuten(schichtSpanne(d, von, bis))]).toEqual([d, von, bis, dauer])
    }
  })
  it('stellt am 28.3.2027 und 31.10.2027 um', () => {
    expect(berlinVersatz(Date.UTC(2027, 2, 28, 0, 59))).toBe(60)
    expect(berlinVersatz(Date.UTC(2027, 2, 28, 1, 0))).toBe(120)
    expect(berlinVersatz(Date.UTC(2027, 9, 31, 0, 59))).toBe(120)
    expect(berlinVersatz(Date.UTC(2027, 9, 31, 1, 0))).toBe(60)
  })
  it('Nachtschicht 22–6 Uhr: 7 Stunden im März, 9 im Oktober, sonst 8', () => {
    const nacht = (d: string) => spannenMinuten(schichtSpanne(d, 22 * 60, 6 * 60)) / 60
    expect(nacht('2027-03-27')).toBe(7)
    expect(nacht('2027-10-30')).toBe(9)
    expect(nacht('2027-01-15')).toBe(8)
  })
  it('fehlende Stunde im März: 2:30 wird 3:30; doppelte Stunde im Oktober: die erste zählt', () => {
    expect(ortszeit(zeitpunkt('2027-03-28', 150))).toEqual({ datum: '2027-03-28', minuten: 210 })
    expect(zeitpunkt('2027-10-31', 150)).toBe(Date.UTC(2027, 9, 31, 0, 30))
  })
  it('gleiche Uhrzeit heißt 24 Stunden', () => {
    expect(spannenMinuten(schichtSpanne('2027-01-15', 420, 420))).toBe(1440)
  })
  it('findet berührte Tage und Minuten in Fenstern', () => {
    const s = schichtSpanne('2027-01-16', 22 * 60, 6 * 60) // Sa auf So
    expect(beruehrteTage(s)).toEqual(['2027-01-16', '2027-01-17'])
    expect(beruehrteTage(schichtSpanne('2027-01-16', 16 * 60, 0))).toEqual(['2027-01-16'])
    expect(minutenImFenster(s, 23 * 60, 6 * 60)).toBe(420)
    expect(minutenImFenster(schichtSpanne('2027-01-16', 240, 720), 23 * 60, 6 * 60)).toBe(120) // 4–12 Uhr
    expect(minutenImFenster(schichtSpanne('2027-01-16', 600, 1080), 23 * 60, 6 * 60)).toBe(0)
    expect(minutenImFenster(schichtSpanne('2027-03-27', 22 * 60, 6 * 60), 23 * 60, 6 * 60)).toBe(360) // Umstellung: 1 Stunde weniger
    expect(minutenAnTagen(s, (d) => wochentag(d) === 6)).toBe(360)
  })
})
