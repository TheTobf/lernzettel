import { describe, expect, it } from 'vitest'
import type { Kontext } from '../src/kern/auswertung.ts'
import { stundenzettel, zettelAlsCsv } from '../src/kern/csv.ts'
import { feiertagSuche } from '../src/kern/feiertage.ts'
import {
  datumKurz, datumLang, dauer, dauerLang, dauerPlusMinus, euro, inWorten, komma, leseStunden, leseUhr, leseZahl, prozent, stundenEingabe, tagInWorten, uhr, zeitraumKnapp,
} from '../src/kern/format.ts'
import { eigeneTermine, erinnerungMinuten, fremdeTermine, icsDatei } from '../src/kern/ics.ts'
import { neuerJob, type Eintrag, type Tag, type Vorlage } from '../src/kern/modell.ts'
import { leseSicherung, schreibeSicherung, standardEinstellungen, type Bestand } from '../src/kern/sicherung.ts'
import { suche } from '../src/kern/suche.ts'
import { zeitpunkt } from '../src/kern/zeit.ts'

const vorlagen: Vorlage[] = [
  { id: 'F', jobId: 'a', art: 'arbeit', name: 'Früh', kuerzel: 'F', farbe: 'sonne', von: 360, bis: 840, pause: 30, reihe: 0 },
  { id: 'N', jobId: 'a', art: 'arbeit', name: 'Nacht; Station 3, links', kuerzel: 'N', farbe: 'nacht', von: 1320, bis: 360, pause: 45, reihe: 1 },
]
const e = (x: Partial<Eintrag>): Eintrag => ({ id: 'e1', jobId: 'a', art: 'arbeit', vorlageId: 'F', von: 360, bis: 840, pause: 30, ...x })
const karte = (...t: Tag[]) => new Map(t.map((x) => [x.datum, x]))
const jetzt = zeitpunkt('2027-01-10', 600)

describe('deutsche Schreibweise', () => {
  it('Beträge, Zahlen, Prozent', () => {
    expect(euro(222_750)).toBe('2.227,50\u00a0€')
    expect(euro(-1234)).toBe('−12,34\u00a0€')
    expect(euro(0)).toBe('0,00\u00a0€')
    expect(komma(1234567.891, 2)).toBe('1.234.567,89')
    expect(komma(-0.001, 2)).toBe('0,00') // kein „−0,00“
    expect(prozent(25)).toBe('25\u00a0%')
    expect(prozent(12.5)).toBe('12,5\u00a0%')
  })
  it('Zeiten und Dauern', () => {
    expect(uhr(930)).toBe('15:30')
    expect(uhr(0)).toBe('0:00')
    expect(zeitraumKnapp(360, 840)).toBe('6–14')
    expect(zeitraumKnapp(390, 0)).toBe('6:30–0')
    expect(dauer(450)).toBe('7:30')
    expect(dauer(-162)).toBe('−2:42')
    expect(dauer(60_000)).toBe('1.000:00')
    expect(dauerPlusMinus(135)).toBe('+2:15')
    expect(dauerPlusMinus(0.2)).toBe('0:00')
    expect(dauerPlusMinus(-0.2)).toBe('0:00')
    expect(dauerLang(8910)).toBe('148\u00a0Std 30\u00a0Min')
    expect(dauerLang(420)).toBe('7\u00a0Std')
    expect(dauerLang(45)).toBe('45\u00a0Min')
  })
  it('Tage und „in …“', () => {
    expect(datumKurz('2026-12-24')).toBe('24.12.')
    expect(datumLang('2026-12-24')).toBe('Donnerstag, 24. Dezember')
    expect(['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-29', '2027-01-11', '2026-12-23'].map((d) => tagInWorten(d, '2026-12-24')))
      .toEqual(['heute', 'morgen', 'übermorgen', 'Dienstag', 'Mo, 11.1.', 'gestern'])
    const b = zeitpunkt('2026-12-24', 60)
    const in_ = (min: number) => inWorten(b + min * 60_000, b).replace(/\u00a0/g, ' ')
    expect([1, 45, 60, 140, 180, 13 * 60, 13 * 60 + 40, 30 * 60, 72 * 60].map(in_)).toEqual([
      'in 1 Minute', 'in 45 Minuten', 'in 1 Stunde', 'in 2 Std 20 Min', 'in 3 Stunden', 'in 13 Stunden', 'in 14 Stunden', 'in 30 Stunden', 'in 3 Tagen',
    ])
  })
  it('liest Eingaben so, wie man sie tippt', () => {
    expect(['15:30', '1530', '15.30', '15', '7', '730', '24:00', '15 Uhr'].map(leseUhr)).toEqual([930, 930, 930, 900, 420, 450, 0, 900])
    expect(['25', '12:75', 'abc', ''].map(leseUhr)).toEqual([null, null, null, null])
    expect(['14,60', '14.60', '1.200', '1.200,50 €', '−3', '', 'x'].map(leseZahl)).toEqual([14.6, 14.6, 1200, 1200.5, -3, null, null])
    expect(['38,5', '38:30', '40', '-2:15', '+4', '−1:30', '7:75', '38 Std'].map(leseStunden)).toEqual([2310, 2310, 2400, -135, 240, -90, null, 2280])
    expect(stundenEingabe(2310)).toBe('38:30')
    expect(leseStunden(stundenEingabe(-135))).toBe(-135)
  })
})

describe('Kalenderdatei', () => {
  const tage = karte(
    { datum: '2027-01-15', eintraege: [e({ id: 'x1', tausch: 'Alex' })], notiz: 'privat', geaendert: Date.UTC(2026, 0, 1, 0, 5) },
    { datum: '2027-03-27', eintraege: [e({ id: 'x2', vorlageId: 'N', von: 1320, bis: 360, pause: 45 })], geaendert: 0 },
    ...['2027-02-01', '2027-02-02', '2027-02-03'].map((datum) => ({ datum, eintraege: [e({ art: 'urlaub' as const })], geaendert: 0 })),
    { datum: '2027-02-05', eintraege: [e({ art: 'krank' })], geaendert: 0 },
  )
  const a = { von: '2027-01-01', bis: '2027-12-31', mitUrlaub: true, mitNotizen: false, jobNamen: null }
  const text = icsDatei(eigeneTermine(tage, vorlagen, a), { name: 'Arbeit', erinnerung: '60', jetzt })
  const zeilen = text.replace(/\r\n /g, '').split('\r\n')
  it('Grundgerüst, CRLF, Zeilen höchstens 75 Bytes', () => {
    expect(zeilen[0]).toBe('BEGIN:VCALENDAR')
    expect(zeilen.at(-2)).toBe('END:VCALENDAR')
    expect(text.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
    for (const z of text.split('\r\n')) expect(new TextEncoder().encode(z).length).toBeLessThanOrEqual(75)
    expect(zeilen.filter((z) => z === 'BEGIN:VEVENT')).toHaveLength(3)
  })
  it('Zeiten in deutscher Ortszeit, Nachtschicht endet am nächsten Tag', () => {
    expect(zeilen).toContain('DTSTART;TZID=Europe/Berlin:20270115T060000')
    expect(zeilen).toContain('DTEND;TZID=Europe/Berlin:20270115T140000')
    expect(zeilen).toContain('DTSTART;TZID=Europe/Berlin:20270327T220000')
    expect(zeilen).toContain('DTEND;TZID=Europe/Berlin:20270328T060000')
  })
  it('Urlaub als ein ganztägiger Termin, krank gar nicht', () => {
    expect(zeilen).toContain('DTSTART;VALUE=DATE:20270201')
    expect(zeilen).toContain('DTEND;VALUE=DATE:20270204') // Ende ist ausschließlich
    expect(text).not.toMatch(/krank/i)
  })
  it('Sonderzeichen maskiert, Tausch dabei, Notiz nur auf Wunsch', () => {
    expect(zeilen).toContain('SUMMARY:Nacht\\; Station 3\\, links')
    expect(zeilen).toContain('DESCRIPTION:Pause: 30 Min\\nGetauscht mit Alex')
    expect(text).not.toContain('privat')
    expect(icsDatei(eigeneTermine(tage, vorlagen, { ...a, mitNotizen: true }), { name: 'x', erinnerung: 'keine', jetzt })).toContain('privat')
  })
  it('Erinnerung: 1 Stunde vorher, am Vorabend um 20 Uhr oder keine', () => {
    expect(zeilen.filter((z) => z === 'TRIGGER:-PT60M')).toHaveLength(2)
    expect(erinnerungMinuten('vorabend', '2027-01-15', 360)).toBe(600)
    expect(erinnerungMinuten('vorabend', '2027-03-28', 360)).toBe(540) // Umstellung auf Sommerzeit
    expect(erinnerungMinuten('keine', '2027-01-15', 360)).toBeNull()
    expect(icsDatei(eigeneTermine(tage, vorlagen, a), { name: 'x', erinnerung: 'keine', jetzt })).not.toContain('VALARM')
  })
  it('gleiche Kennung und höhere Fassung nach einer Änderung', () => {
    expect(zeilen).toContain('UID:x1@arbeitskalender')
    expect(zeilen).toContain('SEQUENCE:5')
  })
  it('geteilter Plan als Kalenderdatei', () => {
    const t = fremdeTermine({
      id: 'p1', name: 'Mia', land: 'BB', stand: '2026-12-24', start: '2027-01-01',
      tage: [{ art: 'leer' }, { art: 'arbeit', schichten: [{ name: 'Früh', kuerzel: 'F', farbe: 'sonne', von: 360, bis: 840 }] }],
    }, '2026-12-24')
    expect(t).toMatchObject([{ titel: 'Mia: Früh', zeit: { datum: '2027-01-02', von: 360, bis: 840 } }])
  })
})

describe('Stundenzettel', () => {
  const job = { ...neuerJob('a', 'Klinik'), soll: { art: 'woche' as const, minuten: 2400 } }
  const k: Kontext = {
    jobs: [job], vorlagen, feiertag: feiertagSuche('BB'), jetzt,
    tage: karte(
      { datum: '2027-01-04', eintraege: [e({})], notiz: '=1+1', geaendert: 0 },
      { datum: '2027-01-05', eintraege: [e({ ist: { von: zeitpunkt('2027-01-05', 355), bis: zeitpunkt('2027-01-05', 851), pausen: [], pauseVonHand: 30 } })], geaendert: 0 },
      { datum: '2027-01-06', eintraege: [e({ art: 'krank' })], geaendert: 0 },
      { datum: '2027-01-20', eintraege: [e({})], geaendert: 0 },
    ),
  }
  const z = stundenzettel('2027-01', job, k)
  it('eine Zeile je Tag, gestempelt vor geplant', () => {
    expect(z.zeilen).toHaveLength(31)
    expect(z.zeilen[0]).toMatchObject({ bemerkung: 'Neujahr', minuten: null })
    expect(z.zeilen[3]).toMatchObject({ beginn: '6:00', ende: '14:00', pause: 30, minuten: 450, herkunft: 'plan' })
    expect(z.zeilen[4]).toMatchObject({ beginn: '5:55', ende: '14:11', minuten: 466, herkunft: 'gestempelt' })
    expect(z.zeilen[5]).toMatchObject({ bemerkung: 'Krank', minuten: 450 })
    expect(z.zeilen[19]).toMatchObject({ herkunft: 'kommt' })
    expect(z).toMatchObject({ gearbeitet: 916, gesamt: 916 + 450 + 450, hatPlanzeiten: true, hatKommende: true })
  })
  it('CSV für deutsches Excel, Texte nie als Formel', () => {
    const csv = zettelAlsCsv(z, (d) => k.tage.get(d)?.notiz)
    const zeilen = csv.split('\r\n')
    expect(csv.startsWith('\ufeffDatum;Tag;Beginn')).toBe(true)
    expect(zeilen[4]).toBe("4.1.2027;Mo;6:00;14:00;30;7,50;7:30;Früh;laut Plan;'=1+1")
    expect(zeilen[32]).toBe('Summe;;;;;30,27;30:16;;;')
  })
})

describe('Sicherung', () => {
  const bestand: Bestand = {
    einstellungen: { ...standardEinstellungen(), eingerichtet: true, land: 'SN', regional: { fronleichnam: true }, teilenName: 'Mia', gesehen: ['x'] },
    jobs: [{ ...neuerJob('a', 'Klinik'), lohn: { art: 'stunde', cent: 1650 }, soll: { art: 'woche', minuten: 2310 }, urlaubstage: 28, resturlaub: { '2027': 1.5 }, konto: { ab: '2027-01-01', start: -90 } }],
    vorlagen,
    tage: [{ datum: '2027-01-15', eintraege: [e({ tausch: 'Alex', ist: { von: 1_800_000_000_000, bis: null, pausen: [{ von: 1_800_000_100_000, bis: null }] } })], notiz: 'Größe ß 😀', symbol: 'geburtstag', geaendert: 5 }],
    plaene: [{ id: 'p1', name: 'Alex', land: 'BE', stand: '2027-01-01', start: '2027-01-01', tage: [{ art: 'arbeit', schichten: [{ name: 'Tag', kuerzel: 'T', farbe: 'himmel', von: 480, bis: 960 }] }, { art: 'leer' }, { art: 'frei' }], gespeichert: 7 }],
    muster: [{ id: 'm1', name: 'Wechsel', felder: ['F', null, 'N'] }],
  }
  it('hin und zurück bleibt alles gleich', () => {
    const r = leseSicherung(schreibeSicherung(bestand, jetzt))
    expect(r).toEqual({ ok: true, bestand, erstellt: jetzt, uebersprungen: 0 })
  })
  it('weist fremde, neuere und kaputte Dateien verständlich ab', () => {
    expect(leseSicherung('{nix')).toEqual({ ok: false, grund: 'keinJson' })
    expect(leseSicherung('[]')).toEqual({ ok: false, grund: 'fremd' })
    expect(leseSicherung('{"app":"andere","version":1}')).toEqual({ ok: false, grund: 'fremd' })
    expect(leseSicherung('{"app":"arbeitskalender","version":99}')).toEqual({ ok: false, grund: 'zuneu' })
    expect(leseSicherung('{"app":"arbeitskalender","version":1}')).toEqual({ ok: false, grund: 'leer' })
  })
  it('überspringt Kaputtes und behält den Rest', () => {
    const roh = JSON.parse(schreibeSicherung(bestand, jetzt))
    roh.tage.push({ datum: '2027-99-99', eintraege: [] }, null, { datum: '2027-01-16', eintraege: [{ jobId: 'gibtsnicht', art: 'arbeit', von: 60, bis: 120, pause: -5, extra: '<script>' }, 'Unsinn'] })
    roh.einstellungen.farbwelt = 'neon'
    roh.einstellungen.modus = 7
    const r = leseSicherung(JSON.stringify(roh))
    if (!r.ok) throw new Error('sollte lesbar sein')
    expect(r.uebersprungen).toBe(2)
    expect(r.bestand.tage).toHaveLength(2)
    expect(r.bestand.tage[1]?.eintraege).toEqual([expect.objectContaining({ jobId: 'a', von: 60, bis: 120, pause: 0 })])
    expect(JSON.stringify(r.bestand)).not.toContain('script')
    expect(r.bestand.einstellungen).toMatchObject({ farbwelt: 'fjord', modus: 'auto', land: 'SN' })
  })
})

describe('Suche', () => {
  const tage = karte(
    { datum: '2026-11-01', eintraege: [], notiz: 'Müllabfuhr Straße', geaendert: 0 },
    { datum: '2027-01-15', eintraege: [e({ tausch: 'Jürgen' })], geaendert: 0 },
    { datum: '2027-01-16', eintraege: [e({ art: 'urlaub' })], geaendert: 0 },
  )
  const s = (q: string) => {
    const r = suche(q, tage, vorlagen, [neuerJob('a', 'Klinik')], feiertagSuche('BB'), '2027-01-10')
    return [...r.kommend, ...r.vergangen].map((t) => `${t.datum} ${t.text}`)
  }
  it('findet Umlaute auch als ue/ss und trennt Kommendes von Vergangenem', () => {
    expect(s('juergen')).toEqual(['2027-01-15 Getauscht mit Jürgen'])
    expect(s('STRASSE')).toEqual(['2026-11-01 Müllabfuhr Straße'])
    expect(s('urlaub')).toEqual(['2027-01-16 Urlaub'])
    expect(s('früh')).toEqual(['2027-01-15 Früh'])
    expect(s('  ')).toEqual([])
  })
})
