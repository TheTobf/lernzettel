import { describe, expect, it } from 'vitest'
import {
  abstand,
  istFaellig,
  istSchwierig,
  kastenStand,
  leseLuecken,
  neuerStand,
  normiereAntwort,
  pruefeAntwort,
  pruefeSatz,
  satzText,
  waehleRunde,
  type LueckenStand,
} from './luecken'

const datei = `---
titel: Test
---

Vorspann wird ignoriert.

## Mengen
lesen: uebung-04-1-mengen

- Die Objekte einer Menge heißen {{Elemente|Element}}.
- Brüche sind als Dezimalzahl {{~abbrechend}} oder {{~periodisch}}.
  > Eselsbrücke: abbrechen
  > oder wiederholen.
- Bei $n$ Elementen hat sie {{$2^n$|2^n|2 hoch n}} Teilmengen,
  also viele.

## Excel

- Mit {{!SUMMEWENN}} addiert man.
`
const { themen, fehler } = leseLuecken(datei, 'mathe')
const [mengen, excel] = themen
const luecke = (loesung: string, rest: Partial<{ auch: string[]; genau: boolean }> = {}) => ({ loesung, auch: [], tauschbar: false, genau: false, ...rest })

describe('Lückentexte lesen', () => {
  it('liest Themen, Sätze, Lücken und Merkhilfen', () => {
    expect(fehler).toEqual([])
    expect(themen.map((t) => [t.id, t.titel, t.zettel, t.saetze.length])).toEqual([
      ['mengen', 'Mengen', 'mathe/uebung-04-1-mengen', 3],
      ['excel', 'Excel', undefined, 1],
    ])
    expect(mengen.saetze[0].luecken).toEqual([luecke('Elemente', { auch: ['Element'] })])
    expect(mengen.saetze[0].teile).toEqual([{ text: 'Die Objekte einer Menge heißen ' }, { luecke: 0 }, { text: '.' }])
    expect(mengen.saetze[1].merkhilfe).toBe('Eselsbrücke: abbrechen oder wiederholen.')
    expect(satzText(mengen.saetze[2])).toBe('Bei $n$ Elementen hat sie $2^n$ Teilmengen, also viele.')
    expect(excel.saetze[0].luecken[0].genau).toBe(true)
  })

  it('meldet Fehler in der Datei', () => {
    const f = leseLuecken('## A\n\n- Ohne Lücke\n- Formel {{$x$}}\n- In $a {{b}} c$\n- Nur {{~eine}}\n- **fett {{b}}**\n\nLoser Text\n\n## B\n\n## A\n\n- {{x}} y', 'mathe').fehler.join('\n')
    for (const teil of ['keine Lücke', 'braucht eine Schreibweise', 'steckt in einer Formel', 'mindestens zwei Lücken', 'fettem Text', 'nicht verstanden: Loser Text', '„B“: keine Sätze', 'Thema „a“ doppelt']) expect(f).toContain(teil)
  })

  it('der Schlüssel hängt am Satz, nicht an den Zusatz-Schreibweisen', () => {
    const s = (text: string) => leseLuecken(`## A\n\n- ${text}`, 'mathe').themen[0].saetze[0].key
    expect(s('Das ist {{x|y}}.')).toBe(s('Das  ist {{x}}.'))
    expect(s('Das ist {{x}}.')).not.toBe(s('Das ist {{z}}.'))
  })
})

describe('Antworten prüfen', () => {
  it('Groß-/Kleinschreibung, Umlaute, Bindestriche und Leerzeichen sind egal', () => {
    expect(normiereAntwort(' Zermelo Fraenkel')).toBe(normiereAntwort('Zermelo-Fraenkel'))
    expect(pruefeAntwort('aequivalenz', luecke('Äquivalenz'))).toBe('richtig')
    expect(pruefeAntwort('', luecke('Menge'))).toBe('falsch')
  })

  it('kleine Tippfehler und andere Endungen gelten als „fast“', () => {
    expect(pruefeAntwort('Junktor', luecke('Junktoren'))).toBe('fast')
    expect(pruefeAntwort('Potenzmnege', luecke('Potenzmenge'))).toBe('fast')
    expect(pruefeAntwort('Klasse', luecke('Klassen'))).toBe('fast')
    expect(pruefeAntwort('Rang', luecke('Ring'))).toBe('falsch')
  })

  it('Gegenteile rutschen nicht als Tippfehler durch', () => {
    expect(pruefeAntwort('rationale Zahlen', luecke('irrationale Zahlen'))).toBe('falsch')
    expect(pruefeAntwort('unecht', luecke('echt'))).toBe('falsch')
    expect(pruefeAntwort('definiert', luecke('undefiniert'))).toBe('falsch')
  })

  it('Formeln: hochgestellte Zeichen, Minuszeichen und Leerzeichen sind egal, Rechenzeichen nicht', () => {
    const potenz = luecke('$2^n$', { auch: ['2^n', '2 hoch n'] })
    for (const e of ['2^n', '2ⁿ', '2 ^ n', '2 hoch n']) expect(pruefeAntwort(e, potenz), e).toBe('richtig')
    expect(pruefeAntwort('n^2', potenz)).toBe('falsch')
    expect(pruefeAntwort('−b/a', luecke('$-\\frac{b}{a}$', { auch: ['-b/a'] }))).toBe('richtig')
    expect(pruefeAntwort('b/a', luecke('$-\\frac{b}{a}$', { auch: ['-b/a'] }))).toBe('falsch')
  })

  it('„!“ verlangt die genaue Schreibweise', () => {
    expect(pruefeAntwort('summewenn', excel.saetze[0].luecken[0])).toBe('richtig')
    expect(pruefeAntwort('SUMMEWENNS', excel.saetze[0].luecken[0])).toBe('falsch')
  })

  it('bei „~“ ist die Reihenfolge egal, doppelt zählt nicht', () => {
    const s = mengen.saetze[1]
    expect(pruefeSatz(s, ['periodisch', 'abbrechend'])).toEqual(['richtig', 'richtig'])
    expect(pruefeSatz(s, ['abbrechend', 'abbrechend'])).toEqual(['richtig', 'falsch'])
    expect(pruefeSatz(s, ['unendlich', 'abbrechend'])).toEqual(['falsch', 'richtig'])
  })

  it('zählt Tippfehler', () => {
    expect(abstand('menge', 'menge')).toBe(0)
    expect(abstand('menge', 'mnge')).toBe(1)
    expect(abstand('', 'abc')).toBe(3)
  })
})

describe('Karteikasten', () => {
  it('gewusst rückt ein Fach weiter, nicht gewusst geht zurück auf Fach 1', () => {
    const a = neuerStand(undefined, true, '2026-12-24')
    expect(a).toEqual({ f: 2, r: 1, x: 0, am: '2026-12-24' })
    expect(neuerStand({ ...a, f: 5 }, true, '2026-12-25').f).toBe(5)
    expect(neuerStand({ ...a, f: 4 }, false, '2026-12-25')).toEqual({ f: 1, r: 1, x: 1, am: '2026-12-25' })
  })

  it('fällig wird ein Satz nach der Pause seines Fachs', () => {
    const st = (f: number): LueckenStand => ({ f, r: 1, x: 0, am: '2026-12-24' })
    expect(istFaellig(st(1), '2026-12-24')).toBe(true)
    expect(istFaellig(st(2), '2026-12-24')).toBe(false)
    expect(istFaellig(st(2), '2026-12-25')).toBe(true)
    expect(istFaellig(st(4), '2026-12-30')).toBe(false)
    expect(istFaellig(st(4), '2026-12-31')).toBe(true)
    expect(istFaellig(undefined, '2026-12-24')).toBe(false)
  })

  const viele = leseLuecken(`## A\n\n${Array.from({ length: 20 }, (_, i) => `- Satz ${i} {{x${i}}}`).join('\n')}`, 'mathe').themen[0].saetze
  const nr = (s: { teile: unknown[] }) => Number(/\d+/.exec(JSON.stringify(s.teile))![0])

  it('eine Runde nimmt unsichere zuerst und mischt neue dazu', () => {
    const staende: Record<string, LueckenStand> = {}
    viele.slice(0, 12).forEach((s, i) => (staende[s.key] = { f: i < 8 ? 1 : 2, r: 1, x: i, am: '2026-12-01' }))
    const runde = waehleRunde(viele, staende, '2026-12-24', 10, () => 0.5).map(nr).sort((a, b) => a - b)
    // drei neue (die ersten der Datei) + sieben unsichere mit den meisten Fehlern
    expect(runde).toEqual([1, 2, 3, 4, 5, 6, 7, 12, 13, 14])
  })

  it('füllt auf, wenn nichts fällig oder neu ist', () => {
    const staende = Object.fromEntries(viele.map((s) => [s.key, { f: 3, r: 1, x: 0, am: '2026-12-24' }]))
    expect(waehleRunde(viele, staende, '2026-12-24', 10)).toHaveLength(10)
    expect(waehleRunde(viele.slice(0, 4), {}, '2026-12-24', 10)).toHaveLength(4)
  })

  it('zählt den Kasten', () => {
    const staende: Record<string, LueckenStand> = {
      [viele[0].key]: { f: 1, r: 0, x: 2, am: '2026-12-24' },
      [viele[1].key]: { f: 3, r: 2, x: 0, am: '2026-12-24' },
    }
    expect(kastenStand(viele, staende, '2026-12-24')).toEqual({ gesamt: 20, faecher: [1, 0, 1, 0, 0], neu: 18, faellig: 1, schwierig: 1 })
    expect(istSchwierig(staende[viele[1].key])).toBe(false)
  })
})
