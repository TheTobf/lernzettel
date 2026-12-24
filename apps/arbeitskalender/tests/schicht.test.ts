import { describe, expect, it } from 'vitest'
import { feiertagSuche } from '../src/kern/feiertage.ts'
import type { Messung } from '../src/kern/modell.ts'
import {
  anteile, gemesseneMinuten, geplanteMinuten, istAbschnitte, pausenVorschlag, planAbschnitte, sonntagUndFeiertag, tageszeit, uhrDauer, vorlagenDauer,
} from '../src/kern/schicht.ts'
import { zeitpunkt } from '../src/kern/zeit.ts'

const h = (t: string) => {
  const [a = 0, b = 0] = t.split(':').map(Number)
  return a * 60 + b
}
const plan = (von: string, bis: string, pause = 0) => ({ von: h(von), bis: h(bis), pause })
const bb = feiertagSuche('BB')

describe('Pausenvorschlag nach Arbeitszeitgesetz', () => {
  it.each([
    ['5:00', 0], ['6:00', 0], ['6:01', 30], ['8:00', 30], ['8:30', 30], ['9:00', 30],
    ['9:30', 30], // 9:30 anwesend − 30 Pause = genau 9 Stunden Arbeit
    ['9:31', 45], ['10:00', 45], ['12:00', 45],
  ])('%s anwesend → %i Minuten', (dauer, pause) => {
    expect(pausenVorschlag(h(dauer))).toBe(pause)
  })
})

describe('Dauer', () => {
  it('auf der Uhr, auch über Mitternacht', () => {
    expect(uhrDauer(h('6:00'), h('14:00'))).toBe(480)
    expect(uhrDauer(h('22:00'), h('6:00'))).toBe(480)
    expect(uhrDauer(h('14:00'), 0)).toBe(600)
    expect(uhrDauer(h('7:00'), h('7:00'))).toBe(1440)
    expect(vorlagenDauer({ von: h('14:00'), bis: h('22:00'), pause: 30 })).toBe(450)
    expect(vorlagenDauer({ von: null, bis: null, pause: 0 })).toBeNull()
  })
  it('an einem echten Tag mit Pause und Zeitumstellung', () => {
    expect(geplanteMinuten(plan('8:00', '16:30', 30), '2027-01-04')).toBe(480)
    expect(geplanteMinuten(plan('22:00', '6:00', 45), '2027-03-27')).toBe(375)
    expect(geplanteMinuten(plan('22:00', '6:00', 45), '2027-10-30')).toBe(495)
    expect(geplanteMinuten(plan('8:00', '8:20', 30), '2027-01-04')).toBe(0) // nie negativ
  })
})

describe('Nacht, Sonntag, Feiertag', () => {
  const rechne = (d: string, p: ReturnType<typeof plan>) => anteile(planAbschnitte(p, d), bb, h('23:00'), h('6:00'))
  it('Nachtschicht von Samstag auf Sonntag', () => {
    expect(rechne('2027-01-16', plan('22:00', '6:00'))).toEqual({ gesamt: 480, nacht: 420, sonntag: 360, feiertag: 0 })
  })
  it('Silvesternacht: ab 0 Uhr ist Neujahr', () => {
    expect(rechne('2026-12-31', plan('22:00', '6:00'))).toEqual({ gesamt: 480, nacht: 420, sonntag: 0, feiertag: 360 })
  })
  it('Pause ohne bekannte Lage wird gleichmäßig verteilt', () => {
    const a = rechne('2027-01-16', plan('22:00', '6:00', 48)) // 10 % Pause
    expect(a.gesamt).toBeCloseTo(432, 6)
    expect(a.nacht).toBeCloseTo(378, 6)
    expect(a.sonntag).toBeCloseTo(324, 6)
  })
  it('Feiertag am Sonntag zählt als „beides“, nicht doppelt', () => {
    // 3.10.2027 ist ein Sonntag
    expect(sonntagUndFeiertag(planAbschnitte(plan('8:00', '16:00'), '2027-10-03'), bb)).toEqual({ nurSonntag: 0, nurFeiertag: 0, beides: 480 })
    expect(sonntagUndFeiertag(planAbschnitte(plan('22:00', '6:00'), '2027-10-02'), bb)).toEqual({ nurSonntag: 0, nurFeiertag: 0, beides: 360 })
  })
  it('24-Stunden-Dienst', () => {
    expect(rechne('2027-01-16', plan('7:00', '7:00'))).toEqual({ gesamt: 1440, nacht: 420, sonntag: 420, feiertag: 0 })
  })
})

describe('gestempelte Zeit', () => {
  const t = (uhr: string, d = '2027-01-15') => zeitpunkt(d, h(uhr))
  const m: Messung = { von: t('13:56'), bis: t('22:11'), pausen: [{ von: t('17:00'), bis: t('17:31') }] }
  it('zieht gestempelte Pausen ab', () => {
    expect(gemesseneMinuten(m, 0)).toBe(495 - 31)
  })
  it('Pause von Hand geht vor', () => {
    expect(gemesseneMinuten({ ...m, pauseVonHand: 45 }, 0)).toBe(450)
  })
  it('läuft noch: bis jetzt, offene Pause zählt mit', () => {
    const laeuft: Messung = { von: t('14:00'), bis: null, pausen: [{ von: t('17:00'), bis: null }] }
    expect(gemesseneMinuten(laeuft, t('17:20'))).toBe(180)
  })
  it('kennt die genaue Lage der Pausen', () => {
    const nacht: Messung = { von: t('22:00'), bis: t('6:00', '2027-01-16'), pausen: [{ von: t('22:15'), bis: t('22:45') }] }
    const a = anteile(istAbschnitte(nacht), bb, h('23:00'), h('6:00'))
    expect(a).toMatchObject({ gesamt: 450, nacht: 420 })
  })
  it('vergisst keine Überschneidung: doppelte und überstehende Pausen', () => {
    const wirr: Messung = { von: t('8:00'), bis: t('12:00'), pausen: [{ von: t('9:00'), bis: t('10:00') }, { von: t('9:30'), bis: t('9:45') }, { von: t('11:30'), bis: null }] }
    expect(istAbschnitte(wirr).reduce((s, a) => s + (a.spanne[1] - a.spanne[0]) / 60000, 0)).toBe(150)
  })
})

describe('Tageszeit ohne Vorlage', () => {
  it.each([
    ['6:00', '14:00', 'frueh'], ['4:00', '12:00', 'frueh'], ['8:00', '16:30', 'tag'], ['9:00', '17:00', 'tag'],
    ['14:00', '22:00', 'spaet'], ['16:00', '0:00', 'spaet'], ['22:00', '6:00', 'nacht'], ['20:00', '8:00', 'nacht'], ['0:00', '8:00', 'nacht'], ['7:00', '7:00', 'nacht'],
  ])('%s–%s → %s', (von, bis, art) => {
    expect(tageszeit(h(von), h(bis))).toBe(art)
  })
})
