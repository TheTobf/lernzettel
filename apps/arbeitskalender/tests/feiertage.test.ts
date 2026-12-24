import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { feiertageImJahr, feiertagSuche, LAENDER, ostersonntag, type Land } from '../src/kern/feiertage.ts'

const referenz = JSON.parse(readFileSync(new URL('./referenz/feiertage.json', import.meta.url), 'utf8')).laender as Record<Land, string[]>
const tage = (jahr: number, l: Land, r = {}) => [...feiertageImJahr(jahr, l, r).keys()].sort()

describe('gesetzliche Feiertage', () => {
  it('Ostern', () => {
    expect([2024, 2025, 2026, 2027, 2028, 2029, 2030, 2038].map(ostersonntag)).toEqual([
      '2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2029-04-01', '2030-04-21', '2038-04-25',
    ])
  })
  it.each(Object.keys(LAENDER) as Land[])('%s stimmt 2026–2030 mit der Vergleichsliste überein', (l) => {
    // Mariä Himmelfahrt gilt in Bayern nur in den meisten Gemeinden und steht in der Vergleichsliste nicht.
    const eigene = [2026, 2027, 2028, 2029, 2030].flatMap((j) => tage(j, l, { mariae: false }))
    expect(eigene).toEqual(referenz[l])
  })
  it('Anzahl je Land 2027', () => {
    const anzahl = Object.fromEntries((Object.keys(LAENDER) as Land[]).map((l) => [l, tage(2027, l).length]))
    expect(anzahl).toEqual({ BW: 12, BY: 13, BE: 10, BB: 12, HB: 10, HH: 10, HE: 10, MV: 11, NI: 10, NW: 11, RP: 11, SL: 12, SN: 11, ST: 11, SH: 10, TH: 11 })
  })
  it('regionale Feiertage lassen sich an- und ausschalten', () => {
    expect(feiertageImJahr(2027, 'BY').get('2027-08-15')?.name).toBe('Mariä Himmelfahrt')
    expect(feiertageImJahr(2027, 'BY', { mariae: false }).has('2027-08-15')).toBe(false)
    expect(feiertageImJahr(2027, 'BY').has('2027-08-08')).toBe(false)
    expect(feiertageImJahr(2027, 'BY', { friedensfest: true }).has('2027-08-08')).toBe(true)
    expect(feiertageImJahr(2027, 'SN').has('2027-05-27')).toBe(false)
    expect(feiertageImJahr(2027, 'SN', { fronleichnam: true }).get('2027-05-27')?.name).toBe('Fronleichnam')
    expect(feiertageImJahr(2027, 'BB', { fronleichnam: true }).has('2027-05-27')).toBe(false)
  })
  it('Buß- und Bettag nur in Sachsen, Mittwoch vor dem 23. November', () => {
    expect(feiertageImJahr(2027, 'SN').get('2027-11-17')?.name).toBe('Buß- und Bettag')
    expect(feiertageImJahr(2028, 'SN').has('2028-11-22')).toBe(true)
    expect(feiertageImJahr(2027, 'BE').has('2027-11-17')).toBe(false)
  })
  it('Berlin hat 2028 einmalig den 17. Juni', () => {
    expect(feiertageImJahr(2028, 'BE').has('2028-06-17')).toBe(true)
    expect(feiertageImJahr(2028, 'BB').has('2028-06-17')).toBe(false)
    expect(feiertageImJahr(2027, 'BE').has('2027-06-17')).toBe(false)
  })
  it('Brandenburg: Oster- und Pfingstsonntag, Heiligabend ist kein Feiertag', () => {
    const f = feiertagSuche('BB')
    expect(f('2027-03-28')?.name).toBe('Ostersonntag')
    expect(f('2027-05-16')?.name).toBe('Pfingstsonntag')
    expect(f('2026-12-24')).toBeUndefined()
    expect(f('2026-12-31')).toBeUndefined()
    expect(f('2027-01-01')?.name).toBe('Neujahr')
  })
  it('fallen zwei Feiertage auf einen Tag, stehen beide da', () => {
    expect(feiertageImJahr(2008, 'BB').get('2008-05-01')?.name).toBe('Tag der Arbeit, Christi Himmelfahrt')
  })
})
