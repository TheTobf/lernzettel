import { describe, expect, it } from 'vitest'
import {
  kontostand, lage, minijobGrenze, stundenlohn, summiere, urlaubImJahr, werteJahr, werteMonat, werteTag, werteWochen, type Kontext,
} from '../src/kern/auswertung.ts'
import { plusTage, wochentag } from '../src/kern/datum.ts'
import { feiertagSuche } from '../src/kern/feiertage.ts'
import { neuerJob, type Eintrag, type Job, type Tag, type Vorlage } from '../src/kern/modell.ts'
import { zeitpunkt } from '../src/kern/zeit.ts'

let nr = 0
const eintrag = (e: Partial<Eintrag> = {}): Eintrag => ({ id: `e${nr++}`, jobId: 'a', art: 'arbeit', vorlageId: null, von: 480, bis: 990, pause: 30, ...e })
const tage = (x: Record<string, Partial<Eintrag>[]>): Map<string, Tag> =>
  new Map(Object.entries(x).map(([datum, e]) => [datum, { datum, eintraege: e.map(eintrag), geaendert: 0 }]))
const job = (x: Partial<Job> = {}): Job => ({ ...neuerJob('a', 'Mein Job'), ...x })
const vorlagen: Vorlage[] = [
  { id: 'F', jobId: 'a', art: 'arbeit', name: 'Früh', kuerzel: 'F', farbe: 'sonne', von: 360, bis: 840, pause: 30, reihe: 0 },
  { id: 'N', jobId: 'a', art: 'arbeit', name: 'Nacht', kuerzel: 'N', farbe: 'nacht', von: 1320, bis: 360, pause: 0, reihe: 1 },
]
const k = (x: Partial<Kontext>): Kontext => ({ tage: new Map(), jobs: [job()], vorlagen, feiertag: feiertagSuche('BB'), jetzt: zeitpunkt('2026-12-24', 600), ...x })
const FEBRUAR = zeitpunkt('2027-02-01', 600)
const vierzig = { art: 'woche' as const, minuten: 2400 }

describe('Soll', () => {
  it('Januar 2027 in Brandenburg: 21 Werktage minus Neujahr = 20 Tage', () => {
    const m = werteMonat('2027-01', k({ jobs: [job({ soll: vierzig })] }))
    expect(m.jobs[0]?.soll).toBe(20 * 480)
    const ohne = werteMonat('2027-01', k({ jobs: [job({ soll: vierzig, feiertagFrei: false })] }))
    expect(ohne.jobs[0]?.soll).toBe(21 * 480)
  })
  it('38,5 Stunden an 5 Tagen, 20 Stunden an 3 Tagen', () => {
    expect(werteMonat('2027-01', k({ jobs: [job({ soll: { art: 'woche', minuten: 2310 } })] })).jobs[0]?.soll).toBe(20 * 462)
    const teil = job({ soll: { art: 'woche', minuten: 1200 }, solltage: [0, 2, 4] })
    // Mo 4×, Mi 4×, Fr 5× minus Neujahr
    expect(werteMonat('2027-01', k({ jobs: [teil] })).jobs[0]?.soll).toBeCloseTo(12 * 400, 6)
  })
  it('feste Monatsstunden bleiben in jedem Monat gleich', () => {
    const fest = job({ soll: { art: 'monat', minuten: 2400 } })
    for (const m of ['2027-01', '2027-02', '2027-05', '2027-12']) expect(werteMonat(m, k({ jobs: [fest] })).jobs[0]?.soll).toBeCloseTo(2400, 6)
  })
  it('ohne Vertragsstunden gibt es kein Soll und keine Differenz', () => {
    const m = werteMonat('2027-01', k({ tage: tage({ '2027-01-04': [{}] }) })).jobs[0]
    expect(m?.soll).toBeNull()
    expect(m?.differenz).toBeNull()
    expect(m?.geplant).toBe(480)
  })
})

describe('geplant, gearbeitet, Gutschriften', () => {
  const t = tage({
    '2027-01-04': [{}], // 8:00–16:30, 30 Pause → 8 h
    '2027-01-05': [{ ist: { von: zeitpunkt('2027-01-05', 475), bis: zeitpunkt('2027-01-05', 1010), pausen: [], pauseVonHand: 30 } }], // 7:55–16:50 → 8:25
    '2027-01-06': [{ art: 'krank' }], // geplante 8 h werden gutgeschrieben
    '2027-01-07': [{ art: 'krank', von: null, bis: null, pause: 0 }], // ohne Plan: Tages-Soll
    '2027-01-08': [{ art: 'urlaub', von: null, bis: null, pause: 0 }],
    '2027-01-09': [{ art: 'urlaub', von: null, bis: null, pause: 0 }], // Samstag: zählt nicht
    '2027-01-11': [{ art: 'urlaub', von: null, bis: null, pause: 0, urlaubstag: 0.5 }],
    '2027-01-12': [{ art: 'frei', von: 480, bis: 990, pause: 30 }],
    '2027-01-29': [{}],
  })
  it('mitten im Monat: Vergangenes und Geplantes getrennt', () => {
    const a = werteMonat('2027-01', k({ tage: t, jobs: [job({ soll: vierzig })], jetzt: zeitpunkt('2027-01-15', 600) })).jobs[0]!
    expect(a.gearbeitet).toBe(480 + 505)
    expect(a.offen).toBe(480)
    expect(a.geplant).toBe(3 * 480)
    expect(a.krank).toBe(960)
    expect(a.urlaub).toBe(480 + 240)
    expect(a.urlaubstage).toBe(1.5)
    expect(a.krankTage).toBe(2)
    expect(a.differenz).toBe(480 + 505 + 480 + 960 + 720 - 9600)
    expect(a.gestempelt).toEqual({ anzahl: 1, minuten: 505, geplant: 480 })
  })
  it('laufende Schicht zählt noch als geplant, nach dem Ende als gearbeitet', () => {
    const waehrend = werteMonat('2027-01', k({ tage: t, jetzt: zeitpunkt('2027-01-04', 700) })).jobs[0]!
    expect(waehrend.gearbeitet).toBe(505) // nur die schon gestempelte
    const danach = werteMonat('2027-01', k({ tage: t, jetzt: zeitpunkt('2027-01-04', 990) })).jobs[0]!
    expect(danach.gearbeitet).toBe(480 + 505)
  })
  it('halb gearbeitet und dann krank: Rest wird gutgeschrieben', () => {
    const d = '2027-01-13'
    const w = werteTag(job({ soll: vierzig }), d, k({
      tage: tage({ [d]: [{ art: 'krank', ist: { von: zeitpunkt(d, 480), bis: zeitpunkt(d, 600), pausen: [] } }] }), jetzt: FEBRUAR,
    }))
    expect(w).toMatchObject({ gearbeitet: 120, krank: 360, soll: 480 })
  })
  it('Urlaub am Feiertag kostet keinen Urlaubstag – außer es war eine Schicht geplant', () => {
    const w = (e: Partial<Eintrag>) => werteTag(job({ soll: vierzig }), '2027-01-01', k({ tage: tage({ '2027-01-01': [{ art: 'urlaub', ...e }] }) }))
    expect(w({ von: null, bis: null }).urlaubstage).toBe(0)
    expect(w({}).urlaubstage).toBe(1)
    expect(w({}).urlaub).toBe(480)
  })
  it('zwei Jobs werden getrennt gerechnet', () => {
    const zwei = [job({ soll: { art: 'woche', minuten: 1200 } }), { ...neuerJob('b', 'Café', 1) }]
    const m = werteMonat('2027-01', k({ jobs: zwei, tage: tage({ '2027-01-04': [{}, { jobId: 'b', von: 1080, bis: 1320, pause: 0 }] }) }))
    expect(m.jobs.map((j) => j.geplant)).toEqual([480, 240])
    expect(summiere(m.jobs).geplant).toBe(720)
    expect(werteMonat('2027-01', k({ jobs: zwei, tage: tage({ '2027-01-04': [{ jobId: 'b' }] }) }), 'b').jobs).toHaveLength(1)
  })
})

describe('geschätzter Verdienst', () => {
  const lohn = { art: 'stunde' as const, cent: 1500 }
  it('Stunden × Lohn, auf den Cent', () => {
    const a = werteMonat('2027-01', k({ jobs: [job({ lohn })], tage: tage({ '2027-01-04': [{ von: 480, bis: 727, pause: 0 }] }) })).jobs[0]!
    expect(a.verdienst?.cent).toBe(6175) // 247 Min × 15 €/h = 61,75 €
  })
  it('ohne Lohn kein Verdienst, ohne Einträge auch nicht', () => {
    expect(werteMonat('2027-01', k({ tage: tage({ '2027-01-04': [{}] }) })).jobs[0]?.verdienst).toBeNull()
    expect(werteMonat('2027-01', k({ jobs: [job({ lohn })] })).jobs[0]?.verdienst).toBeNull()
  })
  it('Zuschläge: Nacht 25 %, Sonntag 50 %, Feiertag 100 %', () => {
    const z = { nacht: 25, nachtVon: 1380, nachtBis: 360, sonntag: 50, feiertag: 100 }
    const a = werteMonat('2027-01', k({
      jobs: [job({ lohn, zuschlaege: z })],
      tage: tage({ '2027-01-16': [{ von: 1320, bis: 360, pause: 0 }], '2027-01-01': [{ von: 480, bis: 960, pause: 0 }] }),
    })).jobs[0]!
    const p = Object.fromEntries(a.verdienst!.posten.map((x) => [x.art, x.cent]))
    expect(p).toEqual({
      arbeit: 24_000, // 16 h × 15 €
      nacht: 2625, // 7 h × 15 € × 25 %
      sonntag: 4500, // 6 h × 15 € × 50 %
      feiertag: 12_000, // 8 h × 15 € × 100 %
    })
    expect(a.verdienst!.cent).toBe(24_000 + 2625 + 4500 + 12_000)
  })
  it('Feiertag am Sonntag: nur der höhere Zuschlag', () => {
    const z = (sonntag: number, feiertag: number) => ({ nacht: null, nachtVon: 1380, nachtBis: 360, sonntag, feiertag })
    const rechne = (so: number, fe: number) => werteMonat('2027-10', k({
      jobs: [job({ lohn, zuschlaege: z(so, fe) })], tage: tage({ '2027-10-03': [{ von: 480, bis: 960, pause: 0 }] }),
    })).jobs[0]!.verdienst!.posten.slice(1)
    expect(rechne(50, 100)).toEqual([{ art: 'feiertag', minuten: 480, prozent: 100, cent: 12_000 }])
    expect(rechne(60, 40)).toEqual([{ art: 'sonntag', minuten: 480, prozent: 60, cent: 7200 }])
  })
  it('Urlaub, krank und freie Feiertage sind bezahlt – abschaltbar', () => {
    const t = tage({ '2027-01-04': [{}], '2027-01-05': [{ art: 'krank' }], '2027-01-06': [{ art: 'urlaub' }] })
    const mit = werteMonat('2027-01', k({ jobs: [job({ lohn, soll: vierzig })], tage: t })).jobs[0]!.verdienst!
    expect(mit.posten.map((p) => [p.art, p.cent])).toEqual([['arbeit', 12_000], ['urlaub', 12_000], ['krank', 12_000], ['feiertagFrei', 12_000]])
    const ohne = werteMonat('2027-01', k({ jobs: [job({ lohn, soll: vierzig, bezahltFrei: false })], tage: t })).jobs[0]!.verdienst!
    expect(ohne.cent).toBe(12_000)
  })
  it('Monatsgehalt: fest, Zuschläge über den errechneten Stundenlohn', () => {
    const j = job({ lohn: { art: 'monat', cent: 260_000 }, soll: vierzig, zuschlaege: { nacht: 25, nachtVon: 1380, nachtBis: 360, sonntag: null, feiertag: null } })
    expect(stundenlohn(j)).toBeCloseTo(1500, 6) // 2600 € ÷ (40 × 13 ÷ 3)
    const a = werteMonat('2027-01', k({ jobs: [j], tage: tage({ '2027-01-11': [{ von: 1320, bis: 360, pause: 0 }] }) })).jobs[0]!
    expect(a.verdienst).toEqual({ cent: 262_625, posten: [{ art: 'gehalt', minuten: null, cent: 260_000 }, { art: 'nacht', minuten: 420, prozent: 25, cent: 2625 }] })
    expect(stundenlohn({ ...j, soll: null })).toBeNull()
  })
  it('Nachtschicht in der Umstellungsnacht: 7 bzw. 9 bezahlte Stunden', () => {
    const v = (d: string) => werteMonat(d.slice(0, 7), k({ jobs: [job({ lohn })], tage: tage({ [d]: [{ von: 1320, bis: 360, pause: 0 }] }) })).jobs[0]!.verdienst!.cent
    expect(v('2027-03-27')).toBe(7 * 1500)
    expect(v('2027-10-30')).toBe(9 * 1500)
  })
  it('Minijob-Grenzen', () => {
    expect(minijobGrenze(2026)).toEqual({ cent: 60_300, jahr: 2026 })
    expect(minijobGrenze(2027)).toEqual({ cent: 63_300, jahr: 2027 })
    expect(minijobGrenze(2029)).toEqual({ cent: 63_300, jahr: 2027 }) // letzte bekannte, mit Jahr ausgewiesen
  })
})

describe('Überstunden-Konto', () => {
  const t = tage({ '2027-01-04': [{ von: 480, bis: 1050 }], '2027-01-05': [{}], '2027-01-06': [{}] }) // 9 h, 8 h, 8 h
  it('zählt ab dem ersten Eintrag bis gestern', () => {
    const s = kontostand(job({ soll: vierzig }), k({ tage: t, jetzt: zeitpunkt('2027-01-06', 1200) }))
    expect(s).toEqual({ minuten: 60, ab: '2027-01-04', bis: '2027-01-05' })
  })
  it('Startwert und eigener Beginn', () => {
    const s = kontostand(job({ soll: vierzig, konto: { ab: '2027-01-05', start: -90 } }), k({ tage: t, jetzt: zeitpunkt('2027-01-07', 0) }))
    expect(s?.minuten).toBe(-90)
  })
  it('Beginn liegt in der Zukunft: nur der Startwert', () => {
    expect(kontostand(job({ soll: vierzig, konto: { ab: '2027-06-01', start: 300 } }), k({ tage: t, jetzt: FEBRUAR }))?.minuten).toBe(300)
  })
  it('ohne Soll oder ohne Einträge gibt es kein Konto', () => {
    expect(kontostand(job(), k({ tage: t }))).toBeNull()
    expect(kontostand(job({ soll: vierzig }), k({}))).toBeNull()
  })
  it('Urlaub, krank und Feiertag verändern das Konto nicht', () => {
    const x: Record<string, Partial<Eintrag>[]> = {}
    for (let d = '2026-12-28'; d <= '2027-01-08'; d = plusTage(d, 1)) {
      if (wochentag(d) > 4 || d === '2027-01-01') continue
      x[d] = [d < '2027-01-04' ? { art: 'urlaub', von: null, bis: null, pause: 0 } : { art: 'krank', von: null, bis: null, pause: 0 }]
    }
    expect(kontostand(job({ soll: vierzig }), k({ tage: tage(x), jetzt: zeitpunkt('2027-01-09', 600) }))?.minuten).toBe(0)
  })
})

describe('Zählungen', () => {
  it('Schichten je Vorlage und freie Zeiten', () => {
    const m = werteMonat('2027-01', k({ tage: tage({
      '2027-01-04': [{ vorlageId: 'F', von: 360, bis: 840 }], '2027-01-05': [{ vorlageId: 'F', von: 360, bis: 840 }],
      '2027-01-06': [{ vorlageId: 'N', von: 1320, bis: 360, pause: 0 }], '2027-01-07': [{ von: 840, bis: 1320 }],
    }) }))
    expect(m.schichten.map((s) => [s.name, s.anzahl, s.minuten])).toEqual([['Früh', 2, 900], ['Eigene Zeit, Spät', 1, 450], ['Nacht', 1, 480]])
    expect(m.arbeitstage).toBe(4)
  })
  it('freie Wochenenden: 5 Samstage im Januar 2027', () => {
    const m = werteMonat('2027-01', k({ tage: tage({
      '2027-01-09': [{}], // Samstag gearbeitet
      '2027-01-17': [{ von: 1320, bis: 360 }], // Sonntagnacht beginnt
      '2027-01-22': [{ von: 1320, bis: 360 }], // Freitagnacht: Samstag und Sonntag beginnt nichts
      '2027-01-23': [{ art: 'urlaub' }],
    }) }))
    expect(m.wochenenden).toEqual({ frei: 3, gesamt: 5 })
  })
  it('längste Strecke, auch über den Monatsrand', () => {
    const x: Record<string, Partial<Eintrag>[]> = {}
    for (let d = '2027-01-28'; d <= '2027-02-04'; d = plusTage(d, 1)) x[d] = [{}]
    x['2027-01-10'] = [{}]
    expect(werteMonat('2027-01', k({ tage: tage(x) })).laengsteStrecke).toBe(8)
    expect(werteMonat('2027-02', k({ tage: tage(x) })).laengsteStrecke).toBe(8)
    expect(werteMonat('2027-03', k({ tage: tage(x) })).laengsteStrecke).toBe(0)
  })
  it('kurze Ruhezeit: Spät auf Früh sind 8 Stunden, geteilter Dienst zählt nicht', () => {
    const m = werteMonat('2027-01', k({ tage: tage({
      '2027-01-14': [{ von: 840, bis: 1320 }], '2027-01-15': [{ von: 360, bis: 840 }],
      '2027-01-18': [{ von: 660, bis: 840 }, { von: 1080, bis: 1320 }], '2027-01-19': [{ von: 600, bis: 1080 }],
    }) }))
    expect(m.kurzeRuhe).toEqual([{ von: '2027-01-14', bis: '2027-01-15', minuten: 480 }])
  })
  it('Urlaub im Jahr: genommen, geplant, übrig mit Resturlaub', () => {
    const j = job({ urlaubstage: 28, resturlaub: { '2027': 2 } })
    const u = (d: string) => ({ [d]: [{ art: 'urlaub' as const, von: null, bis: null }] })
    const t = tage({ ...u('2027-01-04'), ...u('2027-01-05'), ...u('2027-07-12'), ...u('2027-07-17'), ...u('2026-12-28') })
    expect(urlaubImJahr(j, 2027, k({ tage: t, jetzt: FEBRUAR }))).toEqual({ anspruch: 30, genommen: 2, geplant: 1, uebrig: 27 })
    expect(urlaubImJahr(job(), 2027, k({ tage: t, jetzt: FEBRUAR })).uebrig).toBeNull()
  })
  it('Wochenwerte zeigen ganze Wochen, Jahr hat 12 Monate', () => {
    const w = werteWochen('2027-01', k({ jobs: [job({ soll: vierzig })], tage: tage({ '2026-12-30': [{}], '2027-01-04': [{}] }) }))
    expect(w.map((x) => [x.montag, x.minuten, x.soll])).toEqual([
      ['2026-12-28', 480, 1920], ['2027-01-04', 480, 2400], ['2027-01-11', 0, 2400], ['2027-01-18', 0, 2400], ['2027-01-25', 0, 2400],
    ])
    expect(werteJahr(2027, k({ tage: tage({ '2027-03-01': [{}] }) })).map((m) => m.eintraege)).toEqual([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  })
})

describe('nächste Schicht', () => {
  const t = tage({ '2026-12-24': [{ von: 360, bis: 840 }], '2026-12-25': [{ von: 840, bis: 1320 }], '2026-12-26': [{ art: 'urlaub' }] })
  const am = (d: string, uhr: number) => lage({ tage: t, jetzt: zeitpunkt(d, uhr) })
  it('vor, während und nach der Schicht', () => {
    expect(am('2026-12-24', 300).naechste?.datum).toBe('2026-12-24')
    expect(am('2026-12-24', 400).jetzt?.datum).toBe('2026-12-24')
    expect(am('2026-12-24', 400).naechste?.datum).toBe('2026-12-25')
    const danach = am('2026-12-24', 900)
    expect(danach.jetzt).toBeNull()
    expect(danach.geschafft?.datum).toBe('2026-12-24')
    expect(danach.tageBisNaechste).toBe(1)
  })
  it('Nachtschicht läuft nach Mitternacht weiter', () => {
    const n = tage({ '2027-01-10': [{ von: 1320, bis: 360 }] })
    expect(lage({ tage: n, jetzt: zeitpunkt('2027-01-11', 60) }).jetzt?.datum).toBe('2027-01-10')
    expect(lage({ tage: n, jetzt: zeitpunkt('2027-01-11', 420) }).geschafft?.datum).toBe('2027-01-10')
  })
  it('Urlaub heute, leerer Kalender', () => {
    expect(am('2026-12-26', 600)).toMatchObject({ heuteArt: 'urlaub', naechste: null, jetzt: null })
    expect(lage({ tage: new Map(), jetzt: 0 })).toMatchObject({ heuteArt: null, naechste: null, geschafft: null })
  })
  it('gestempelt geht vor: früher gegangen heißt nicht mehr „läuft“', () => {
    const d = '2027-01-12'
    const n = tage({ [d]: [{ von: 480, bis: 960, ist: { von: zeitpunkt(d, 480), bis: zeitpunkt(d, 900), pausen: [] } }] })
    expect(lage({ tage: n, jetzt: zeitpunkt(d, 930) })).toMatchObject({ jetzt: null, geschafft: { datum: d } })
    const o = tage({ [d]: [{ von: 480, bis: 960, ist: { von: zeitpunkt(d, 480), bis: null, pausen: [] } }] })
    expect(lage({ tage: o, jetzt: zeitpunkt(d, 1000) }).jetzt?.datum).toBe(d) // Überstunden: läuft weiter
  })
})
