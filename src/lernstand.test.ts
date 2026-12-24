import { describe, expect, it } from 'vitest'
import { fachById } from './faecher'
import { fragenPool } from './fragen'
import { heuteDran, planFuer } from './heute'
import { APP_ZETTEL, LUECKEN } from './inhalte'
import { geschaffteFaecher, istGeschrieben, klausurDatum, laufendeFaecher } from './klausur'
import { rendere } from './markdown'
import { berechnePlan, lerntage, planText, planZettel, verteile, type PlanEinstellung } from './plan'
import { bereinige, fuehreZusammen, leer, type Zustand } from './speicher'
import { formelText } from './formeltext'
import { hebeHervor, sucheZettel } from './suche'
import { sammleWichtiges } from './wichtig'
import { wochenListe, type Zettel } from './zettel'

const z = (teil: Partial<Zettel> & { id: string }): Zettel => ({ fach: 'mathe', typ: 'uebung', titel: teil.id, inhalt: '', lokal: false, ...teil })
const heilig = new Date(2026, 11, 24, 9)
const mathe = fachById('mathe')!
const rewe = fachById('externes-rechnungswesen')!

describe('Klausurtermine', () => {
  it('Voreinstellung: geschriebene Fächer sind geschafft, die anderen nach Termin sortiert', () => {
    expect(laufendeFaecher(leer(), heilig).map((f) => f.id)).toEqual(['mathe', 'wirtschaftsinformatik'])
    expect(geschaffteFaecher(leer(), heilig).map((f) => f.id)).toEqual(['externes-rechnungswesen', 'internationales-management'])
    expect(klausurDatum(mathe, leer())).toBe('2027-02-08')
  })

  it('eigener Termin hat Vorrang, auch für eine Wiederholung', () => {
    const s = { ...leer(), klausur: { mathe: '2027-03-01', 'externes-rechnungswesen': '2027-03-10' } }
    expect(klausurDatum(mathe, s)).toBe('2027-03-01')
    expect(istGeschrieben(rewe, s, heilig)).toBe(false)
    expect(laufendeFaecher(s, heilig).map((f) => f.id)).toEqual(['wirtschaftsinformatik', 'mathe', 'externes-rechnungswesen'])
  })

  it('am Klausurtag läuft das Fach noch, am Tag danach ist es geschafft, von Hand geht beides', () => {
    expect(istGeschrieben(mathe, leer(), new Date(2027, 1, 8))).toBe(false)
    expect(istGeschrieben(mathe, leer(), new Date(2027, 1, 9))).toBe(true)
    expect(istGeschrieben(rewe, leer(), new Date(2026, 11, 1))).toBe(true)
    expect(istGeschrieben(mathe, { ...leer(), geschrieben: { mathe: true } }, heilig)).toBe(true)
    expect(istGeschrieben(rewe, { ...leer(), geschrieben: { 'externes-rechnungswesen': false } }, heilig)).toBe(false)
  })

  it('geschriebene Fächer zählen nicht mehr im Wochen-Check', () => {
    const alle = [z({ id: 'm' }), z({ id: 'r', fach: 'externes-rechnungswesen' })]
    expect(laufendeFaecher(leer(), heilig).flatMap((f) => wochenListe(alle, f.id, heilig)).map((x) => x.id)).toEqual(['m'])
  })
})

describe('Lernplan', () => {
  const e = (rest: Partial<PlanEinstellung> = {}): PlanEinstellung => ({ start: '2026-12-01', wochentage: [], tage: [], ...rest })
  const zettel = Array.from({ length: 4 }, (_, i) => z({ id: `z${i}` }))
  const plan = (fertig: number, heute: string, einst = e(), heuteFertig = 0) => berechnePlan(zettel, (id) => Number(id.slice(1)) < fertig, heuteFertig, einst, '2026-12-11', heute)

  it('kennt freie Wochentage und einzelne freie Tage, der Klausurtag selbst zählt nicht', () => {
    // 1.12.2026 = Dienstag, 6.12. = Sonntag
    expect(lerntage('2026-12-01', '2026-12-11', e({ wochentage: [0], tage: ['2026-12-03'] }))).toEqual(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'])
    expect(lerntage('2026-12-09', '2026-12-11', e({ wochentage: [3, 4] }))).toHaveLength(2) // alles frei: dann zählen alle
    expect(lerntage('2026-12-11', '2026-12-11', e())).toEqual([])
  })

  it('verteilt gleichmäßig und lässt am Ende Zeit zum Wiederholen', () => {
    const tage = lerntage('2026-12-01', '2026-12-11', e())
    expect(verteile(4, tage)).toEqual({ termine: ['2026-12-01', '2026-12-03', '2026-12-05', '2026-12-07'], wiederholenAb: '2026-12-09' })
    expect(verteile(30, tage).termine.at(-1)).toBe('2026-12-10') // mehr Zettel als Tage: mehrere pro Tag, kein Puffer
    expect(verteile(3, []).termine).toEqual([])
  })

  it('im Plan, voraus und hinterher', () => {
    expect(planText(plan(0, '2026-12-01'))).toBe('Im Plan')
    expect(planText(plan(1, '2026-12-03'))).toBe('Im Plan')
    expect(planText(plan(3, '2026-12-03'))).toBe('Im Plan, 1 Lernzettel voraus')
    expect(plan(1, '2026-12-05').hinterher).toBe(2)
    expect(planText(plan(1, '2026-12-04'))).toBe('1 Tag hinterher')
    expect(planText(plan(4, '2026-12-08'))).toBe('Alle Lernzettel geschafft')
  })

  it('passt sich bei Rückstand an: Offenes wird ab heute neu verteilt', () => {
    const p = plan(1, '2026-12-06')
    expect(p.offen.map((o) => o.datum)).toEqual(['2026-12-06', '2026-12-07', '2026-12-08'])
    // heute schon einen geschafft: der nächste kommt erst am nächsten Lerntag
    expect(plan(2, '2026-12-08', e(), 1).offen.map((o) => o.datum)).toEqual(['2026-12-09', '2026-12-10'])
    expect(plan(1, '2026-12-05', e(), 1).offen[0].datum > '2026-12-05').toBe(true)
  })

  it('freie Tage zählen nicht als Rückstand', () => {
    expect(plan(1, '2026-12-05', e({ tage: ['2026-12-04'] })).hinterher).toBe(1)
  })

  it('Reihenfolge: Übungen, Ergänzungen, zum Schluss Klausur-Lernzettel; Blätter und `plan: nein` fehlen', () => {
    const alle = [z({ id: 'k', typ: 'klausur' }), z({ id: 'b', typ: 'blatt', uebung: 1 }), z({ id: 'x', typ: 'extra' }), z({ id: 'y', typ: 'extra', imPlan: false }), z({ id: 'u', uebung: 1 })]
    expect(planZettel(alle, 'mathe').map((x) => x.id)).toEqual(['u', 'x', 'k'])
  })
})

describe('Heute dran', () => {
  const dran = (s: Zustand, heute = heilig) => heuteDran(APP_ZETTEL, s, LUECKEN, heute)

  it('neue Installation: ein bis drei Schritte, zuerst die nächste Klausur', () => {
    const s = dran(leer())
    expect(s.length).toBeGreaterThan(0)
    expect(s.length).toBeLessThanOrEqual(3)
    expect(s[0]).toMatchObject({ icon: 'lesen', fertig: false })
    expect(s[0].fach.id).toBe('mathe')
    expect(s.every((x) => ['mathe', 'wirtschaftsinformatik'].includes(x.fach.id))).toBe(true)
  })

  it('falsche Fragen erscheinen und bleiben nach dem Üben abgehakt stehen', () => {
    const [f] = fragenPool(APP_ZETTEL.filter((x) => x.fach === 'mathe'))
    const s: Zustand = { ...leer(), fragen: { [f.key]: { r: 0, f: 1, zuletzt: false } } }
    expect(dran(s).find((x) => x.id === 'falsche:mathe')).toMatchObject({ fertig: false, text: '1 Frage war zuletzt falsch' })
    const danach: Zustand = { ...s, fragen: { [f.key]: { r: 1, f: 1, zuletzt: true } }, tage: { '2026-12-24': { zettel: [], tests: ['falsche:mathe'], luecken: { mathe: 10 } } } }
    expect(dran(danach).filter((x) => x.fertig).map((x) => x.id)).toEqual(['falsche:mathe', 'luecken:mathe'])
  })

  it('mit Lernplan: der Zettel von heute; geschafft bleibt er abgehakt und es kommt kein neuer nach', () => {
    const s: Zustand = { ...leer(), plan: { mathe: { start: '2026-12-24', wochentage: [], tage: [] } } }
    const erster = planZettel(APP_ZETTEL, 'mathe')[0]
    expect(dran(s)[0]).toMatchObject({ id: `lesen:${erster.id}`, fertig: false })
    const danach: Zustand = { ...s, gelesen: { [erster.id]: ['2026-W52'] }, tage: { '2026-12-24': { zettel: [erster.id], tests: [], luecken: {} } } }
    expect(dran(danach).filter((x) => x.id.startsWith('lesen:mathe'))).toMatchObject([{ id: `lesen:${erster.id}`, fertig: true }])
    expect(planFuer(mathe, APP_ZETTEL, danach, heilig)).toMatchObject({ fertig: 1, hinterher: 0 })
  })

  it('an freien Tagen steht für das Fach nichts an', () => {
    const s: Zustand = { ...leer(), plan: { mathe: { start: '2026-12-23', wochentage: [4], tage: [] } } }
    expect(dran(s).filter((x) => x.fach.id === 'mathe' && x.icon !== 'lesen')).toEqual([])
  })
})

describe('Speicher: neue Felder', () => {
  it('eine alte Installation ohne die neuen Felder wird vollständig gelesen', () => {
    const alt = { version: 1, gelesen: { 'mathe/uebung-02-aussagenlogik': ['2026-W45'] }, haken: {}, klausur: { mathe: '2027-02-10' }, eigene: [], tests: {}, fragen: {}, aufgaben: { 'x#0': 'richtig' }, schrift: 1.2, design: 'dunkel' }
    expect(bereinige(alt)).toEqual({ ...leer(), ...alt })
  })

  it('übernimmt nur gültige Werte', () => {
    const s = bereinige({
      luecken: { a: { f: 3, r: 2, x: 1, am: '2026-12-24' }, b: { f: 9, r: 0, x: 0, am: '2026-12-24' }, c: 1 },
      plan: { mathe: { start: '2026-12-24', wochentage: [0, 9, 'x'], tage: ['2026-12-31', 'morgen'] }, chemie: { start: '2026-12-24' }, wirtschaftsinformatik: { start: 'bald' } },
      geschrieben: { mathe: true, chemie: true, 'externes-rechnungswesen': 'ja' },
      tage: { '2026-12-24': { zettel: ['a', 1], tests: null, luecken: { mathe: 3, x: 'y' } }, heute: {} },
    })
    expect(s.luecken).toEqual({ a: { f: 3, r: 2, x: 1, am: '2026-12-24' } })
    expect(s.plan).toEqual({ mathe: { start: '2026-12-24', wochentage: [0], tage: ['2026-12-31'] } })
    expect(s.geschrieben).toEqual({ mathe: true })
    expect(s.tage).toEqual({ '2026-12-24': { zettel: ['a'], tests: [], luecken: { mathe: 3 } } })
  })

  it('Sicherung zusammenführen: der neuere Stand eines Satzes gewinnt', () => {
    const a = { ...leer(), luecken: { s: { f: 2, r: 1, x: 0, am: '2026-12-20' }, t: { f: 5, r: 4, x: 0, am: '2026-12-24' } } }
    const b = { ...leer(), luecken: { s: { f: 4, r: 3, x: 0, am: '2026-12-23' }, t: { f: 1, r: 0, x: 1, am: '2026-12-01' } }, geschrieben: { mathe: true } }
    const s = fuehreZusammen(a, b)
    expect([s.luecken.s.f, s.luecken.t.f]).toEqual([4, 5])
    expect(s.geschrieben).toEqual({ mathe: true })
  })
})

describe('Formeln als Text', () => {
  it('ersetzt Befehle durch Zeichen', () => {
    expect(formelText('M \\subseteq \\mathbb{N}')).toBe('M ⊆ ℕ')
    expect(formelText('\\{1,2\\} \\cap \\emptyset = \\emptyset')).toBe('{1,2} ∩ ∅ = ∅')
    expect(formelText('\\neg(A \\land B) \\Leftrightarrow \\neg A \\lor \\neg B')).toBe('¬(A ∧ B) ⇔ ¬A ∨ ¬B')
  })
  it('kann Brüche, Wurzeln und Hochzahlen, auch verschachtelt', () => {
    expect(formelText('\\frac{a+b}{2}')).toBe('(a+b)/2')
    expect(formelText('\\sqrt[3]{x^2}')).toBe('³√x²')
    expect(formelText('x_{1,2} = -\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}')).toBe('x₁,₂ = -p/2 ± √((p/2)² - q)')
    expect(formelText('10^{n+1}')).toBe('10^(n+1)')
  })
})

describe('Suche mit Vorschau', () => {
  const alle = [
    z({ id: 'a', titel: 'Mengen', inhalt: 'Vorspann\n\n## Begriffe\n\nDie **Potenzmenge** hat $2^n$ Elemente.\n\n## Test\n\n> [!FRAGE]\n> Geheimwort?\n> - [x] a\n' }),
    z({ id: 'b', titel: 'Potenzmenge üben', inhalt: '## Los\n\nText' }),
  ]

  it('nennt den Abschnitt mit Sprungmarke und hebt die Wörter hervor, Titel zuerst', () => {
    const t = sucheZettel(alle, 'potenzmenge')
    expect(t.map((x) => [x.zettel.id, x.imTitel])).toEqual([['b', true], ['a', false]])
    expect(t[1].stellen[0]).toMatchObject({ abschnitt: 'Begriffe', marke: 'h-begriffe' })
    expect(t[1].stellen[0].teile.filter((x) => x.treffer).map((x) => x.text)).toEqual(['Potenzmenge'])
  })

  it('Testfragen verraten sich nicht, Sonderzeichen stören nicht', () => {
    expect(sucheZettel(alle, 'geheimwort')).toEqual([])
    expect(sucheZettel(alle, '(')).toEqual([])
    expect(hebeHervor('a+b', '+').teile.map((x) => x.text)).toEqual(['a', '+', 'b'])
  })

  it('die Sprungmarken stimmen mit den gerenderten Überschriften überein', () => {
    for (const zettel of APP_ZETTEL) {
      const html = rendere(zettel.inhalt).html
      for (const s of sucheZettel([zettel], 'die').flatMap((t) => t.stellen)) if (s.marke) expect(html, `${zettel.id} ${s.marke}`).toContain(`id="${s.marke}"`)
    }
  })
})

describe('Alles Wichtige', () => {
  it('sammelt Merke, Definition und Formel, die Nummer passt zur Sprungmarke im Lernzettel', () => {
    for (const g of sammleWichtiges(APP_ZETTEL)) {
      const html = rendere(g.zettel.inhalt).html
      for (const k of g.kaesten) expect(html, `${g.zettel.id} ${k.nr}`).toContain(`id="kasten-${k.nr}" class="callout callout-${k.art.toLowerCase()}"`)
    }
  })
})
