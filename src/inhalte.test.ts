import { describe, expect, it } from 'vitest'
import { BILD_DATEIEN } from './bilder'
import { FAECHER } from './faecher'
import { leseFragen } from './fragen'
import { APP_ZETTEL, LUECKEN, ROH, WOERTERBUCH } from './inhalte'
import { satzText } from './luecken'
import { anzahlAufgaben, rendere, rendereInline } from './markdown'
import { bezeichnung } from './zettel'

// Prüft alle Lernzettel in inhalte/ – nach dem Anlegen neuer Lernzettel `npm test` ausführen.
describe('Lernzettel in inhalte/', () => {
  it('es gibt Lernzettel', () => {
    expect(APP_ZETTEL.length).toBeGreaterThan(0)
  })

  for (const { zettel, fehler } of ROH) {
    describe(zettel.id, () => {
      it('liegt im Ordner eines bekannten Fachs', () => {
        expect(FAECHER.map((f) => f.id)).toContain(zettel.id.split('/')[0])
      })

      it('hat einen vollständigen Kopfbereich', () => {
        expect(fehler).toEqual([])
      })

      it('hat Inhalt und keine doppelte #-Überschrift', () => {
        expect(zettel.inhalt.length).toBeGreaterThan(100)
        expect(zettel.inhalt).not.toMatch(/^#\s/m)
      })

      it('alle Formeln lassen sich darstellen', () => {
        const { html } = rendere(zettel.inhalt)
        const fehlerhaft = [...html.matchAll(/class="katex-error"[^>]*title="([^"]*)"/g)].map((m) => m[1])
        expect(fehlerhaft).toEqual([])
      })

      if (zettel.typ === 'blatt') {
        it('Übungsblatt: enthält Aufgaben', () => {
          expect(anzahlAufgaben(zettel.inhalt)).toBeGreaterThan(0)
        })
      } else {
        it('hat einen Test mit mindestens 5 korrekten Multiple-Choice-Fragen', () => {
          const { fragen, fehler: f } = leseFragen(zettel.inhalt)
          expect(f).toEqual([])
          expect(fragen.length).toBeGreaterThanOrEqual(5)
        })
      }

      it('übrig gebliebene $-Zeichen deuten auf kaputte Formeln hin', () => {
        const { html } = rendere(zettel.inhalt)
        const ohneFormeln = html.replace(/<span class="katex[\s\S]*?<\/annotation>|<code>[\s\S]*?<\/code>|<svg[\s\S]*?<\/svg>/g, '')
        expect(ohneFormeln).not.toMatch(/\$[^\s]/)
      })
    })
  }

  it('keine zwei Lernzettel mit gleicher Übung und gleichem Teil', () => {
    const schluessel = APP_ZETTEL.filter((z) => z.typ !== 'extra').map((z) => `${z.fach}: ${bezeichnung(z)}`)
    const doppelt = schluessel.filter((s, i) => schluessel.indexOf(s) !== i)
    expect(doppelt).toEqual([])
  })
})

describe('Fachbegriffe in inhalte/<fach>/_begriffe.md', () => {
  it('es gibt Wörterbücher', () => {
    expect(Object.keys(WOERTERBUCH).length).toBeGreaterThan(0)
  })

  for (const [fach, { begriffe, fehler }] of Object.entries(WOERTERBUCH)) {
    describe(fach, () => {
      it('gehört zu einem bekannten Fach', () => {
        expect(FAECHER.map((f) => f.id)).toContain(fach)
      })

      it('ist vollständig und ohne doppelte Begriffe', () => {
        expect(fehler).toEqual([])
        expect(begriffe.length).toBeGreaterThan(0)
      })

      it('alle Formeln lassen sich darstellen', () => {
        const kaputt = begriffe.filter((b) => rendere(b.erklaerung).html.includes('katex-error')).map((b) => b.begriff)
        expect(kaputt).toEqual([])
      })

      it('Erklärungen sind kurz und einfach (höchstens ~600 Zeichen)', () => {
        expect(begriffe.filter((b) => b.erklaerung.length > 600).map((b) => b.begriff)).toEqual([])
      })
    })
  }
})

describe('Bilder in inhalte/<fach>/bilder/*.svg', () => {
  const namen = BILD_DATEIEN.map((b) => b.name)
  const benutzt = APP_ZETTEL.flatMap((z) => [...z.inhalt.matchAll(/\]\(bild:([^\s")]+)/g)].map((m) => ({ zettel: z.id, name: m[1] })))

  it('alle bestehen die Prüfung (nur einfache Formen, keine Skripte, keine festen Farben)', () => {
    expect(BILD_DATEIEN.filter((b) => b.fehler.length).map((b) => `${b.name}: ${b.fehler.join(', ')}`)).toEqual([])
  })

  it('haben eindeutige, einfache Namen', () => {
    expect(namen.filter((n) => !/^[a-z0-9-]+$/.test(n))).toEqual([])
    expect(namen.filter((n, i) => namen.indexOf(n) !== i)).toEqual([])
  })

  it('jedes im Lernzettel genannte Bild gibt es, jedes vorhandene wird benutzt', () => {
    expect(benutzt.filter((b) => !namen.includes(b.name))).toEqual([])
    expect(namen.filter((n) => !benutzt.some((b) => b.name === n))).toEqual([])
  })

  it('jedes Bild hat eine Beschreibung und wird wirklich angezeigt', () => {
    for (const z of APP_ZETTEL) {
      expect(z.inhalt, z.id).not.toMatch(/!\[\s*\]\(bild:/)
      expect((rendere(z.inhalt).html.match(/<figure><svg /g) ?? []).length, z.id).toBe(benutzt.filter((b) => b.zettel === z.id).length)
    }
  })
})

describe('Lückentexte in inhalte/<fach>/_luecken.md', () => {
  for (const [fach, { themen, fehler }] of Object.entries(LUECKEN)) {
    describe(fach, () => {
      it('gehört zu einem bekannten Fach', () => {
        expect(FAECHER.map((f) => f.id)).toContain(fach)
      })

      it('alle Sätze sind gültig und kommen nur einmal vor', () => {
        expect(fehler).toEqual([])
      })

      it('jedes Thema nennt einen vorhandenen Lernzettel zum Nachlesen', () => {
        expect(themen.filter((t) => !APP_ZETTEL.some((z) => z.id === t.zettel)).map((t) => t.titel)).toEqual([])
      })

      it('Sätze sind kurz und alle Formeln lassen sich darstellen', () => {
        const saetze = themen.flatMap((t) => t.saetze)
        expect(saetze.filter((s) => satzText(s).length > 260).map(satzText)).toEqual([])
        const teile = saetze.flatMap((s) => [...s.teile.map((t) => ('text' in t ? t.text : s.luecken[t.luecke].loesung)), s.merkhilfe ?? ''])
        const kaputt = teile.filter((t) => {
          const html = rendereInline(t)
          return html.includes('katex-error') || html.replace(/<span class="katex[\s\S]*?<\/annotation>|<code>[\s\S]*?<\/code>|<svg[\s\S]*?<\/svg>/g, '').includes('$')
        })
        expect(kaputt).toEqual([])
      })
    })
  }
})
