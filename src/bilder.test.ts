import { describe, expect, it } from 'vitest'
import { BILD_DATEIEN, bildHtml, pruefeSvg } from './bilder'

const svg = (inhalt: string, kopf = 'viewBox="0 0 10 10"') => `<svg xmlns="http://www.w3.org/2000/svg" ${kopf}>${inhalt}</svg>`

describe('Prüfung der SVG-Bilder', () => {
  it('lässt einfache Formen mit den erlaubten Klassen durch', () => {
    expect(pruefeSvg(svg('<g transform="rotate(5 1 1)"><circle class="b-linie" cx="5" cy="5" r="2"/><text class="b-text b-mitte" x="1" y="2">A &amp; B</text></g>'))).toEqual([])
  })

  it('lehnt alles ab, was Skripte, fremde Inhalte oder feste Farben bringen könnte', () => {
    const boese = [
      svg('<script>alert(1)</script>'),
      svg('<circle onclick="alert(1)" r="1"/>'),
      svg('<image href="https://example.com/x.png"/>'),
      svg('<a href="javascript:alert(1)"><circle r="1"/></a>'),
      svg('<foreignObject><p>x</p></foreignObject>'),
      svg('<style>* { fill: red }</style>'),
      svg('<rect fill="url(#x)" width="1" height="1"/>'),
      svg('<circle class="hidden" r="1"/>'),
      svg('<!-- Kommentar --><circle r="1"/>'),
      svg("<circle r='1'/>"),
      svg('<g><circle r="1"/>'),
      svg('<circle r="1"/>', 'width="10"'),
      '<svg viewBox="0 0 1 1"><circle r="1"/></svg><script>1</script>',
    ]
    for (const b of boese) expect(pruefeSvg(b), b).not.toEqual([])
  })

  it.skipIf(!BILD_DATEIEN.length)('liefert das Bild mit Beschreibung für Vorlese-Programme', () => {
    expect(bildHtml(BILD_DATEIEN[0].name, 'Zwei "Kreise" <b>')).toMatch(/^<svg role="img" aria-label="Zwei &quot;Kreise&quot; &lt;b&gt;" xmlns/)
  })

  it('kennt nur geprüfte Dateien', () => {
    expect(bildHtml('gibt-es-nicht', 'x')).toBeUndefined()
  })
})
