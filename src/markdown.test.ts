import { describe, expect, it } from 'vitest'
import { BILD_DATEIEN } from './bilder'
import { anzahlAufgaben, rendere, rendereInline, saeubereHtml } from './markdown'

describe('Markdown', () => {
  it('rendert Kästen mit eigenem und Standard-Titel', () => {
    const { html } = rendere('> [!MERKE] Kettenregel\n> Außen mal innen\n\n> [!WARNING]\n> Vorsicht')
    expect(html).toContain('class="callout callout-merke"')
    expect(html).toContain('<span>Kettenregel</span>')
    expect(html).toContain('<p>Außen mal innen</p>')
    expect(html).toContain('callout-achtung')
    expect(html).toContain('Achtung – typischer Fehler')
  })

  it('Lösungen sind aufklappbar (auch mit Umlaut geschrieben)', () => {
    for (const art of ['LOESUNG', 'LÖSUNG', 'Lösung']) {
      const { html } = rendere(`> [!${art}]\n> $x = 3$`)
      expect(html).toMatch(/^<details class="callout callout-loesung"><summary>/)
      expect(html).toContain('class="katex"')
    }
  })

  it('normale Zitate und unbekannte Kästen bleiben Zitate', () => {
    expect(rendere('> Hallo').html).toContain('<blockquote>')
    expect(rendere('> [!QUATSCH]\n> x').html).toContain('<blockquote>')
  })

  it('nummeriert Checklisten-Punkte', () => {
    const r = rendere('- [ ] eins\n- [x] zwei\n\nAbsatz\n\n- normal')
    expect(r.haken).toBe(2)
    expect(r.html).toContain('data-haken="0"')
    expect(r.html).toContain('data-haken="1"')
    expect(r.html).not.toContain('checked')
    expect(r.html).toContain('<ul class="haken-liste">')
    expect(r.html).toContain('<ul>\n<li>normal</li>')
  })

  it('sammelt ##-Abschnitte mit eindeutigen IDs', () => {
    const r = rendere('## Übersicht\n\n### Unter\n\n## Übersicht\n\n## $f\'(x)$ *ableiten*')
    expect(r.abschnitte).toEqual([
      { id: 'h-uebersicht', text: 'Übersicht' },
      { id: 'h-uebersicht-2', text: 'Übersicht' },
      { id: 'h-f-x-ableiten', text: "f'(x) ableiten" },
    ])
  })

  it('Formeln inline und als Block, Euro-Beträge bleiben Text', () => {
    const { html } = rendere('Kosten $K(x) = 0{,}5x^2$ kosten 30 €.\n\n$$\n\\frac{a}{b}\n$$')
    expect(html).toContain('class="katex-display"')
    expect(html).toContain('kosten 30 €.')
    expect(html).not.toContain('katex-error')
  })

  it('Tabellen sind seitlich wischbar, externe Links öffnen neu', () => {
    const { html } = rendere('| a | b |\n|---|---|\n| 1 | 2 |\n\n[x](https://example.com) [y](#h-a)')
    expect(html).toContain('<div class="tabelle"><table>')
    expect(html).toContain('<a target="_blank" rel="noopener noreferrer" href="https://example.com">')
    expect(html).toContain('<a href="#h-a">')
  })
})

describe('Testfragen im Text', () => {
  it('Fragen erscheinen nicht im Text, eine reine „Test“-Überschrift verschwindet', () => {
    const r = rendere('## Inhalt\n\nText\n\n## Test\n\n> [!FRAGE]\n> Was?\n> - [x] a\n> - [ ] b\n\n> [!QUIZ]\n> Wer?\n> - [x] c\n> - [ ] d')
    expect(r.html).not.toContain('Was?')
    expect(r.html).not.toContain('Wer?')
    expect(r.html).not.toContain('Test')
    expect(r.haken).toBe(0)
    expect(r.abschnitte.map((a) => a.text)).toEqual(['Inhalt'])
  })

  it('Überschriften mit weiterem Inhalt bleiben', () => {
    const r = rendere('## Test\n\nErst lesen!\n\n> [!FRAGE]\n> Was?\n> - [x] a')
    expect(r.html).toContain('<h2')
    expect(r.html).toContain('Erst lesen!')
  })
})

describe('Aufgaben', () => {
  const md = '> [!AUFGABE] Aufgabe 1a\n> Rechne $2+2$.\n\n> [!ANSATZ]\n> Zähle.\n\n> [!LOESUNG] Lösungsvorschlag\n> $4$\n\n> [!AUFGABE] Aufgabe 1b\n> Noch eine.'

  it('jede Aufgabe bekommt nummerierte Knöpfe, Tipp und Lösung sind zugeklappt', () => {
    const r = rendere(md)
    expect(r.aufgaben).toBe(2)
    expect(anzahlAufgaben(md)).toBe(2)
    expect(r.html).toContain('data-aufgabe="0"')
    expect(r.html).toContain('data-aufgabe="1"')
    expect(r.html).toContain('data-status="gerechnet"')
    expect(r.html).toContain('<details class="callout callout-ansatz"><summary>')
    expect(r.html).toContain('Tipp zum Ansatz')
    expect(r.html).toContain('<span>Lösungsvorschlag</span>')
  })

  it('andere Kästen bekommen keine Knöpfe', () => {
    expect(rendere('> [!BEISPIEL]\n> x').html).not.toContain('aufgabe-status')
  })
})

describe('Eigene Bilder', () => {
  it.skipIf(!BILD_DATEIEN.length)('stehen nebeneinander, mit Bildunterschrift samt Formel', () => {
    const { name } = BILD_DATEIEN[0]
    const { html } = rendere(`Text davor\n![Schnitt](bild:${name} "**Schnitt** $M \\cap N$")\n![Vereinigung](bild:${name})\n\nText danach`)
    expect(html.match(/<div class="bilder">/g)).toHaveLength(1)
    expect(html.match(/<figure><svg role="img"/g)).toHaveLength(2)
    expect(html).toContain('aria-label="Schnitt"')
    expect(html).toContain('<figcaption><strong>Schnitt</strong> <span class="katex">')
    expect(html).toContain('<p>Text davor</p>')
    expect(html).toContain('<p>Text danach</p>')
  })

  it('unbekannte Bilder erscheinen als Beschreibung, Bilder von außen werden nie geladen', () => {
    expect(rendere('![Ein Haus](bild:haus)').html).toContain('<p class="bild-fehlt">Ein Haus</p>')
    expect(rendere('Bild: ![Zähler](https://example.com/x.png)').html).toBe('<p>Bild: Zähler</p>\n')
    expect(rendereInline('![Zähler](https://example.com/x.png)')).toBe('Zähler')
  })
})

describe('HTML im Markdown', () => {
  it('einfache Auszeichnung bleibt, Attribute und alles andere nicht', () => {
    expect(saeubereHtml('a<br>b<sup class="x" onclick="y">2</sup>')).toBe('a<br>b<sup>2</sup>')
    expect(saeubereHtml('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(saeubereHtml('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;')
    expect(saeubereHtml('<!-- weg -->ok')).toBe('ok')
  })

  it('gilt im ganzen Lernzettel und in einzelnen Zeilen', () => {
    expect(rendere('| a |\n|---|\n| x<br>y |').html).toContain('x<br>y')
    expect(rendere('<div onmouseover="x()">Hallo</div>').html).toContain('<div>Hallo</div>')
    expect(rendereInline('a <iframe src="x"></iframe>')).toBe('a &lt;iframe src="x"&gt;&lt;/iframe&gt;')
    expect(rendere('[Klick](javascript:alert(1))').html).toBe('<p>Klick</p>\n')
  })
})

describe('Sprungmarken', () => {
  it('jeder offene Kasten hat eine fortlaufende Marke', () => {
    const { html } = rendere('> [!MERKE] A\n> x\n\n> [!LOESUNG]\n> > [!FORMEL] B\n> > y\n\n> [!DEFINITION] C\n> z')
    expect([...html.matchAll(/id="kasten-(\d+)" class="callout callout-(\w+)"/g)].map((m) => [m[1], m[2]])).toEqual([
      ['0', 'merke'],
      ['1', 'formel'],
      ['2', 'definition'],
    ])
  })
})
