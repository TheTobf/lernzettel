import { describe, expect, it } from 'vitest'
import { LernDB } from './db'
import { aktuelleSaison, besitz, gluecksbringerDa, neueBelohnungen, stufeAus, tageBisEnde } from './pass'
import { ALLE_BELOHNUNGEN, MUSTER_CSS, SAISONS, XP_PRO_STUFE } from './content/pass'
import { belohnen, dayKey, nextStreak } from './motivation'
import { louis, muenzen } from './muenzen'
import { DEFAULT_PROFILE } from './types'

const DAY = 86_400_000
const zeit = (j: number, m: number, t: number) => new Date(j, m - 1, t, 12).getTime()

describe('Reise-Pass', () => {
  it('4 Saisons mit je 25 Stufen, letzte Stufe = Bildschirmrand, Kennungen eindeutig, Muster vorhanden', () => {
    expect(SAISONS.map((s) => s.id)).toEqual(['winter', 'fruehling', 'sommer', 'herbst'])
    for (const s of SAISONS) { expect(s.stufen).toHaveLength(25); expect(s.stufen[24].art).toBe('effekt') }
    expect(new Set(ALLE_BELOHNUNGEN.map((b) => b.id)).size).toBe(ALLE_BELOHNUNGEN.length)
    for (const b of ALLE_BELOHNUNGEN.filter((x) => x.art === 'muster')) expect(MUSTER_CSS[b.wert!], b.id).toBeTypeOf('function')
  })
  it('Saison nach Monat, jedes Jahr wieder – der Winter geht über den Jahreswechsel', () => {
    expect(aktuelleSaison(zeit(2026, 12, 24)).id).toBe('winter')
    expect(aktuelleSaison(zeit(2027, 2, 28)).id).toBe('winter')
    expect(aktuelleSaison(zeit(2027, 3, 1)).id).toBe('fruehling')
    expect(aktuelleSaison(zeit(2031, 11, 30)).id).toBe('herbst')
    expect(tageBisEnde(SAISONS[0], zeit(2026, 12, 24))).toBe(66)
    expect(tageBisEnde(SAISONS[0], zeit(2027, 2, 28))).toBe(0)
  })
  it('Stufen aus Punkten, Besitz bleibt über Saisons hinweg', () => {
    expect(stufeAus(0).stufe).toBe(0)
    expect(stufeAus(XP_PRO_STUFE * 3 + 10)).toMatchObject({ stufe: 3, rest: 10 })
    expect(stufeAus(1e9)).toMatchObject({ stufe: 25, fertig: true })
    const [w, f] = SAISONS
    expect(besitz({ seasonXp: { winter: XP_PRO_STUFE * 2, fruehling: XP_PRO_STUFE } }).map((x) => x.id)).toEqual(['tier-minou', w.stufen[0].id, w.stufen[1].id, f.stufen[0].id])
    expect(neueBelohnungen(w, 2 * XP_PRO_STUFE - 10, 4 * XP_PRO_STUFE + 10)).toEqual(w.stufen.slice(1, 4))
  })
  it('Glücksbringer retten einen verpassten Tag', () => {
    const now = zeit(2026, 12, 24)
    const p = { ...DEFAULT_PROFILE, streak: 8, lastActiveDay: dayKey(now - 2 * DAY) }
    expect(nextStreak(p, now, 0)).toMatchObject({ streak: 1, verbraucht: 0 })
    expect(nextStreak(p, now, 1)).toMatchObject({ streak: 9, verbraucht: 1 })
    expect(gluecksbringerDa({ seasonXp: { winter: XP_PRO_STUFE * 5 } })).toBe(1)
    expect(gluecksbringerDa({ seasonXp: { winter: XP_PRO_STUFE * 5 }, gluecksbringerWeg: 1 })).toBe(0)
  })
  it('belohnen zählt Saison-Punkte und meldet neue Stufen', async () => {
    const d = new LernDB('pass-1')
    await d.profile.put({ ...DEFAULT_PROFILE, seasonXp: { winter: XP_PRO_STUFE - 5 } })
    const { profile, events } = await belohnen(10, { d, now: zeit(2026, 12, 24) })
    expect(profile.seasonXp?.winter).toBe(XP_PRO_STUFE + 5)
    expect(events.find((e) => e.typ === 'pass')).toMatchObject({ stufe: 1, belohnung: { id: SAISONS[0].stufen[0].id } })
  })
  it('Münzen: Punkte werden auf 4 bis 30 Münzen verteilt, die Summe bleibt gleich', () => {
    for (const xp of [3, 10, 57, 400, 2000]) {
      const m = muenzen(xp)
      expect(m.length).toBeGreaterThanOrEqual(4)
      expect(m.length).toBeLessThanOrEqual(30)
      expect(m.reduce((a, b) => a + b, 0)).toBe(xp)
    }
    louis.add(20); louis.take(15); louis.take(15)
    expect(louis.ausstehend).toBe(0)
  })
})
