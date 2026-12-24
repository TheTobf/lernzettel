/**
 * Bilder in Lernzetteln: ausschließlich eigene SVG-Dateien aus inhalte/<fach>/bilder/<name>.svg.
 *
 * Im Lernzettel (eigene Zeile, mehrere untereinander stehen nebeneinander):
 *
 *   ![Zwei Kreise, der gemeinsame Teil ist gefärbt](bild:venn-schnitt "**Schnitt** $M \cap N$: in beiden")
 *
 * Die Dateien werden streng geprüft (pruefeSvg): nur einfache Formen, keine Skripte, keine Verweise nach außen,
 * keine festen Farben – die Farben kommen über die Klassen b-… aus index.css und passen so zu hell und dunkel.
 * Eine Datei, die nicht durch die Prüfung kommt, wird nicht angezeigt (und lässt `npm test` scheitern).
 */
const dateien = import.meta.glob('../inhalte/*/bilder/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

/** Klassen, mit denen die Bilder gestaltet werden (Aussehen in index.css) */
export const BILD_KLASSEN = [
  'b-linie', // Umriss
  'b-fein', // dünne Hilfslinie, Achse
  'b-strich', // gestrichelte Linie
  'b-akzent', // Linie in der Fachfarbe
  'b-rot', // Linie in Rot
  'b-rot-strich', // gestrichelte Linie in Rot (z. B. Asymptote)
  'b-flaeche', // Fläche in der Fachfarbe
  'b-flaeche-2', // zweite, hellere Fläche
  'b-flaeche-rot', // Fläche in Rot (Fehler)
  'b-punkt', // gefüllter Punkt
  'b-punkt-offen', // Punkt, der nicht dazugehört
  'b-blatt', // Fläche in Hintergrundfarbe
  'b-mathe', // kursive Formelschrift
  'b-doppel', // Buchstabe mit Doppelstrich für Zahlbereiche (N, Z, Q, R)
  'b-text', // normale Beschriftung
  'b-klein', // kleine Beschriftung
  'b-stark', // fette Beschriftung in der Fachfarbe
  'b-text-rot', // Beschriftung in Rot
  'b-code', // Zelle, Quelltext
  'b-mitte',
  'b-ende',
]

const TAGS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'text', 'tspan'])
const ATTRIBUTE = new Set([
  'xmlns', 'viewBox', 'class', 'd', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height',
  'points', 'transform', 'dx', 'dy', 'fill-rule', 'baseline-shift', 'font-size',
])
const MAX_GROESSE = 20_000

/** Prüft eine SVG-Datei; leere Liste = in Ordnung */
export function pruefeSvg(text: string): string[] {
  const fehler: string[] = []
  const t = text.trim()
  if (t.length > MAX_GROESSE) fehler.push(`zu groß (${t.length} Zeichen, erlaubt ${MAX_GROESSE})`)
  if (!/^<svg[\s>]/.test(t) || !t.endsWith('</svg>')) fehler.push('muss mit <svg …> beginnen und mit </svg> enden')
  if (!/^<svg[^>]*\sviewBox="0 0 \d+(\.\d+)? \d+(\.\d+)?"/.test(t)) fehler.push('viewBox="0 0 Breite Höhe" fehlt')
  if (/<[!?]/.test(t)) fehler.push('Kommentare, DOCTYPE und <?…?> sind nicht erlaubt')
  if (/&(?!(amp|lt|gt|quot|#\d+);)/.test(t)) fehler.push('unbekanntes &-Zeichen')

  const offen: string[] = []
  const rest = t.replace(/<(\/?)([^\s/>]*)((?:\s+[^\s=>]+="[^"<>]*")*)\s*(\/?)>/g, (_, zu: string, name: string, attribute: string, selbst: string) => {
    if (!TAGS.has(name)) fehler.push(`<${name}> ist nicht erlaubt`)
    if (zu) {
      if (offen.pop() !== name) fehler.push(`</${name}> passt nicht`)
      return ''
    }
    if (!selbst) offen.push(name)
    for (const m of attribute.matchAll(/([^\s=]+)="([^"]*)"/g)) {
      const [, attr, wert] = m
      if (!ATTRIBUTE.has(attr)) fehler.push(`Attribut ${attr} ist nicht erlaubt`)
      else if (attr === 'xmlns' ? wert !== 'http://www.w3.org/2000/svg' : /[:#;]|url|data|script/i.test(wert)) fehler.push(`Wert von ${attr} ist nicht erlaubt`)
      if (attr === 'class') for (const k of wert.split(/\s+/)) if (!BILD_KLASSEN.includes(k)) fehler.push(`Klasse ${k} ist nicht erlaubt`)
    }
    return ''
  })
  if (offen.length) fehler.push(`nicht geschlossen: ${offen.join(', ')}`)
  if (/[<>]/.test(rest)) fehler.push('Schreibweise eines Tags ist nicht erlaubt')
  return [...new Set(fehler)]
}

export interface Bild {
  name: string
  svg: string
  fehler: string[]
}

export const BILD_DATEIEN: Bild[] = Object.entries(dateien).map(([pfad, svg]) => ({
  name: pfad.split('/').pop()!.replace(/\.svg$/, ''),
  svg: svg.trim(),
  fehler: pruefeSvg(svg),
}))

const BILDER = new Map(BILD_DATEIEN.filter((b) => !b.fehler.length).map((b) => [b.name, b.svg]))

function alsAttribut(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Geprüftes SVG mit Beschreibung für Vorlese-Programme; undefined, wenn es das Bild nicht gibt */
export function bildHtml(name: string, beschreibung: string): string | undefined {
  const svg = BILDER.get(name)
  return svg?.replace(/^<svg/, `<svg role="img" aria-label="${alsAttribut(beschreibung)}"`)
}
