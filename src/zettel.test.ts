import { describe, expect, it } from 'vitest'
import { findeFach, fachAktiv, fachById } from './faecher'
import {
  alsMarkdown,
  ausPfad,
  baueZettel,
  bezeichnung,
  dateiname,
  entferneCodeRahmen,
  gleicherPlatz,
  gliedereFach,
  leseKopf,
  naechsteBlaetter,
  reihenfolge,
  klartext,
  teileText,
  wochenListe,
  type Zettel,
} from './zettel'
import { sucheZettel } from './suche'

function z(teil: Partial<Zettel> & { id: string }): Zettel {
  return { fach: 'mathe', typ: 'uebung', titel: teil.id, inhalt: '', lokal: false, ...teil }
}

describe('Kopfbereich', () => {
  it('liest Schlüssel, Anführungszeichen und Doppelpunkte im Wert', () => {
    const { kopf, inhalt } = leseKopf('---\r\ntitel: "Beispiel: Ableitungen"\r\nÜbung: 3\r\ntyp: uebung\r\n---\r\n\r\n## Los\r\n')
    expect(kopf).toEqual({ titel: 'Beispiel: Ableitungen', uebung: '3', typ: 'uebung' })
    expect(inhalt).toBe('\n## Los\n')
  })

  it('ohne Kopf bleibt der Text unverändert', () => {
    expect(leseKopf('Hallo').kopf).toEqual({})
  })

  it('entfernt einen ```markdown-Rahmen aus dem Chat', () => {
    expect(entferneCodeRahmen('```markdown\n---\ntitel: A\n---\nText\n```')).toBe('---\ntitel: A\n---\nText')
    expect(entferneCodeRahmen('  Text  ')).toBe('Text')
  })
})

describe('Lernzettel bauen', () => {
  it('nimmt das Fach aus dem Ordner', () => {
    const { fach, id } = ausPfad('../inhalte/externes-rechnungswesen/uebung-02-1-bilanz.md')
    expect(fach).toBe('externes-rechnungswesen')
    expect(id).toBe('externes-rechnungswesen/uebung-02-1-bilanz')
    const r = baueZettel(id, '---\ntitel: Bilanz\ntyp: übung\nuebung: 2\nteil: 1\ndatum: 2026-11-04\n---\nText', { fach })
    expect(r.fehler).toEqual([])
    expect(r.zettel).toMatchObject({ fach, typ: 'uebung', uebung: 2, teil: 1, titel: 'Bilanz', inhalt: 'Text' })
  })

  it('meldet fehlende Angaben', () => {
    const r = baueZettel('mathe/x', '---\ntyp: uebung\ndatum: 4.11.2026\n---\nText', { fach: 'mathe' })
    expect(r.fehler).toEqual(['uebung: Nummer fehlt', 'titel fehlt', 'datum „4.11.2026“ nicht im Format JJJJ-MM-TT'])
  })

  it('erkennt Fächer an verschiedenen Schreibweisen', () => {
    expect(findeFach('Externes Rechnungswesen')?.id).toBe('externes-rechnungswesen')
    expect(findeFach('ExReWe')?.id).toBe('externes-rechnungswesen')
    expect(findeFach('Mathematik')?.id).toBe('mathe')
    expect(findeFach('WInfo')?.id).toBe('wirtschaftsinformatik')
    expect(findeFach('Internationales Management')?.id).toBe('internationales-management')
    expect(findeFach('Chemie')).toBeUndefined()
  })

  it('bezeichnet und benennt Lernzettel', () => {
    const a = z({ id: 'a', uebung: 3, teil: 2, titel: 'Kettenregel & Co.' })
    expect(bezeichnung(a)).toBe('Übung 3 · Teil 2')
    expect(dateiname(a)).toBe('uebung-03-2-kettenregel-co.md')
    expect(bezeichnung(z({ id: 'k', typ: 'klausur' }))).toBe('Klausur-Lernzettel')
  })

  it('Markdown-Export lässt sich wieder einlesen', () => {
    const a = z({ id: 'lokal/x', uebung: 4, teil: 1, titel: 'Zinsen: einfach', datum: '2026-11-04', kurz: 'Kurz', inhalt: '## A\n\nText' })
    const r = baueZettel('lokal/x', alsMarkdown(a), { lokal: true })
    expect(r.fehler).toEqual([])
    expect(r.zettel).toEqual({ ...a, lokal: true })
  })
})

describe('Gliederung und Wochen-Check', () => {
  const alle = [
    z({ id: 'u2b', uebung: 2, teil: 2 }),
    z({ id: 'u1', uebung: 1 }),
    z({ id: 'u2a', uebung: 2, teil: 1 }),
    z({ id: 'x', typ: 'extra' }),
    z({ id: 'r1', fach: 'externes-rechnungswesen', uebung: 1 }),
  ]

  it('sortiert nach Übung und Teil', () => {
    const g = gliedereFach(alle, 'mathe')
    expect(g.uebungen.map((u) => [u.nr, u.zettel.map((x) => x.id)])).toEqual([
      [1, ['u1']],
      [2, ['u2a', 'u2b']],
    ])
    expect(g.extra.map((x) => x.id)).toEqual(['x'])
    expect(reihenfolge(alle, 'mathe').map((x) => x.id)).toEqual(['u1', 'u2a', 'u2b', 'x'])
  })

  it('ohne Klausur-Lernzettel: alle Übungen; danach nur der Klausur-Lernzettel', () => {
    const heute = new Date(2026, 10, 4)
    expect(wochenListe(alle, 'mathe', heute).map((x) => x.id)).toEqual(['u1', 'u2a', 'u2b'])
    const mitKlausur = [...alle, z({ id: 'k2', typ: 'klausur', teil: 2 }), z({ id: 'k1', typ: 'klausur', teil: 1 })]
    expect(wochenListe(mitKlausur, 'mathe', heute).map((x) => x.id)).toEqual(['k1', 'k2'])
    expect(wochenListe(mitKlausur, 'externes-rechnungswesen', heute).map((x) => x.id)).toEqual(['r1'])
  })

  it('Wirtschaftsinformatik startet erst im Dezember', () => {
    const winfo = fachById('wirtschaftsinformatik')!
    expect(fachAktiv(winfo, new Date(2026, 10, 30))).toBe(false)
    expect(fachAktiv(winfo, new Date(2026, 11, 1))).toBe(true)
    const w = [z({ id: 'w1', fach: 'wirtschaftsinformatik', uebung: 1 })]
    expect(wochenListe(w, 'wirtschaftsinformatik', new Date(2026, 10, 4))).toEqual([])
    expect(wochenListe(w, 'wirtschaftsinformatik', new Date(2026, 11, 7))).toHaveLength(1)
  })
})

describe('Suche', () => {
  const alle = [
    z({ id: 'a', titel: 'Kettenregel', inhalt: 'Äußere mal innere Ableitung' }),
    z({ id: 'b', titel: 'Zinsen', inhalt: 'Bei der **Kettenregel** gilt …' }),
    z({ id: 'c', titel: 'Bilanz', fach: 'externes-rechnungswesen', uebung: 4, inhalt: 'Aktiva und Passiva' }),
  ]
  const ids = (frage: string) => sucheZettel(alle, frage).map((t) => t.zettel.id)

  it('findet Titel vor Textstellen', () => {
    expect(ids('kettenregel')).toEqual(['a', 'b'])
    expect(sucheZettel(alle, 'kettenregel')[1].stellen[0].teile.map((t) => t.text).join('')).toContain('Kettenregel gilt')
  })

  it('alle Wörter müssen vorkommen, auch Fach und Übung zählen', () => {
    expect(ids('aktiva rechnungswesen')).toEqual(['c'])
    expect(ids('exrewe übung 4')).toEqual(['c'])
    expect(ids('aktiva mathe')).toEqual([])
    expect(ids('   ')).toEqual([])
  })

  it('macht Formeln, Tabellen und Code lesbar', () => {
    expect(klartext('- Für $x \\in \\mathbb{R}$ gilt `$A$1`.\n\n| a | b |\n|---|---|\n| $1 \\le 2$ | **ja** |')).toBe('Für x ∈ ℝ gilt $A$1. a b 1 ≤ 2 ja')
  })
})

describe('Einfügen aus dem Chat', () => {
  const a = '---\ntitel: A\nfach: mathe\ntyp: uebung\nuebung: 1\n---\n\n## Eins\n\n---\n\nText nach Trennlinie'
  const b = '---\ntitel: B\nfach: rewe\ntyp: uebung\nuebung: 2\n---\n\n```sql\nSELECT 1;\n```\n\nEnde'

  it('trennt mehrere Lernzettel, Trennlinien im Text stören nicht', () => {
    expect(teileText(`${a}\n\n${b}`)).toEqual([a, b])
  })

  it('entfernt Codeblock-Rahmen und Chat-Text dazwischen, Codeblöcke im Zettel bleiben', () => {
    const chat = `Hier sind deine Lernzettel:\n\n\`\`\`markdown\n${a}\n\`\`\`\n\nUnd Teil zwei:\n\n\`\`\`markdown\n${b}\n\`\`\`\n\nViel Erfolg!`
    expect(teileText(chat)).toEqual([a, b])
  })

  it('~~~-Codeblöcke im Zettel beenden den ```-Rahmen nicht', () => {
    const c = '---\ntitel: C\nfach: winfo\ntyp: uebung\nuebung: 1\n---\n\n~~~sql\nSELECT 1;\n~~~\n\n~~~\nohne Sprache\n~~~\n\nEnde'
    expect(teileText(`\`\`\`markdown\n${c}\n\`\`\`\nTschüss`)).toEqual([c])
  })

  it('Text ohne Kopfbereich bleibt ein Lernzettel', () => {
    expect(teileText('```md\n## Nur Text\n```')).toEqual(['## Nur Text'])
    expect(teileText('   ')).toEqual([])
  })

  it('Standard-Fach greift nur, wenn keins angegeben ist', () => {
    expect(baueZettel('x', '---\ntitel: T\ntyp: extra\n---\nI', { standardFach: 'internationales-management' }).zettel.fach).toBe('internationales-management')
    expect(baueZettel('x', '---\ntitel: T\nfach: Mathe\ntyp: extra\n---\nI', { standardFach: 'internationales-management' }).zettel.fach).toBe('mathe')
  })

  it('Ordner und fach: im Kopf müssen zusammenpassen', () => {
    expect(baueZettel('x', '---\ntitel: T\nfach: mathe\ntyp: extra\n---\nI', { fach: 'externes-rechnungswesen' }).fehler).toEqual([
      'fach: „mathe“ passt nicht zum Ordner „externes-rechnungswesen“',
    ])
  })

  it('gleicher Platz = gleiche Übung und gleicher Teil im selben Fach', () => {
    expect(gleicherPlatz(z({ id: 'a', uebung: 3, teil: 1 }), z({ id: 'b', uebung: 3, teil: 1, titel: 'neu' }))).toBe(true)
    expect(gleicherPlatz(z({ id: 'a', uebung: 3, teil: 1 }), z({ id: 'b', uebung: 3, teil: 2 }))).toBe(false)
    expect(gleicherPlatz(z({ id: 'a', uebung: 3 }), z({ id: 'b', uebung: 3, fach: 'externes-rechnungswesen' }))).toBe(false)
    expect(gleicherPlatz(z({ id: 'a', typ: 'extra', titel: 'X' }), z({ id: 'b', typ: 'extra', titel: 'Y' }))).toBe(false)
  })
})

describe('Übungsblätter', () => {
  it('werden erkannt und brauchen eine Übungsnummer', () => {
    const r = baueZettel('mathe/blatt-04', '---\ntitel: Übungsblatt 4\ntyp: Übungsblatt\nuebung: 4\ntermin: 2026-11-12\n---\nAufgaben', { fach: 'mathe' })
    expect(r.fehler).toEqual([])
    expect(r.zettel).toMatchObject({ typ: 'blatt', uebung: 4, termin: '2026-11-12' })
    expect(bezeichnung(r.zettel)).toBe('Übungsblatt 4')
    expect(dateiname(r.zettel)).toBe('blatt-04-uebungsblatt-4.md')
    expect(baueZettel('x', '---\ntitel: B\ntyp: blatt\ntermin: 12.11.\n---\nA', { fach: 'mathe' }).fehler).toEqual([
      'uebung: Nummer fehlt',
      'termin „12.11.“ nicht im Format JJJJ-MM-TT',
    ])
  })

  it('stehen in der Gruppe ihrer Übung zuerst, aber nicht im Wochen-Check', () => {
    const alle = [z({ id: 'u4', uebung: 4 }), z({ id: 'b4', typ: 'blatt', uebung: 4 }), z({ id: 'b5', typ: 'blatt', uebung: 5 }), z({ id: 'u1', uebung: 1 })]
    expect(gliedereFach(alle, 'mathe').uebungen.map((u) => [u.nr, u.zettel.map((x) => x.id)])).toEqual([
      [1, ['u1']],
      [4, ['b4', 'u4']],
      [5, ['b5']],
    ])
    expect(wochenListe(alle, 'mathe', new Date(2026, 10, 4)).map((x) => x.id)).toEqual(['u1', 'u4'])
  })

  it('nächste Übungen: heute bis in 7 Tagen, die nächste zuerst', () => {
    const alle = [
      z({ id: 'vorbei', typ: 'blatt', uebung: 1, termin: '2026-11-03' }),
      z({ id: 'spaeter', typ: 'blatt', uebung: 3, termin: '2026-11-11' }),
      z({ id: 'heute', typ: 'blatt', uebung: 2, termin: '2026-11-04' }),
      z({ id: 'weit', typ: 'blatt', uebung: 4, termin: '2026-11-20' }),
      z({ id: 'ohne', typ: 'blatt', uebung: 5 }),
    ]
    expect(naechsteBlaetter(alle, new Date(2026, 10, 4, 18)).map((x) => x.id)).toEqual(['heute', 'spaeter'])
  })

  it('Termin bleibt beim Exportieren erhalten', () => {
    const b = z({ id: 'lokal/b', typ: 'blatt', uebung: 2, titel: 'Blatt 2', termin: '2026-11-12', inhalt: 'Aufgaben' })
    expect(baueZettel('lokal/b', alsMarkdown(b), { lokal: true }).zettel).toEqual({ ...b, lokal: true })
  })
})
