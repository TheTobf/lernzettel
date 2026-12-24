// Gemeinsame Helfer zum Zeichnen auf ein Canvas mit der Schrift der App
export type Brett = CanvasRenderingContext2D

const SCHRIFT = `'Asap', system-ui, sans-serif`

export async function schriftBereit(): Promise<void> {
  try {
    await Promise.all(['800 40px', '600 24px', '600 condensed 24px', '450 24px'].map((s) => document.fonts.load(`${s} ${SCHRIFT}`, 'Mäß 0123–')))
  } catch {
    /* dann mit der Ersatzschrift */
  }
}

export function neuesBrett(breite: number, hoehe: number): Brett {
  const c = document.createElement('canvas')
  c.width = breite
  c.height = hoehe
  const b = c.getContext('2d')
  if (!b) throw new Error('Dieses Gerät kann kein Bild erzeugen')
  b.textBaseline = 'alphabetic'
  return b
}

export interface TextArt {
  groesse: number
  dicke?: number
  schmal?: boolean
  farbe: string
  /** verkleinert die Schrift, bis der Text passt */
  breite?: number
  lage?: CanvasTextAlign
}

export function schreibe(b: Brett, text: string, x: number, y: number, a: TextArt): number {
  const setze = (g: number) => { b.font = `${a.dicke ?? 500} ${a.schmal ? 'condensed ' : ''}${g}px ${SCHRIFT}` }
  let g = a.groesse
  setze(g)
  if (a.breite) {
    while (b.measureText(text).width > a.breite && g > a.groesse * 0.62) setze((g -= 1))
    if (b.measureText(text).width > a.breite) {
      while (text.length > 2 && b.measureText(`${text}…`).width > a.breite) text = text.slice(0, -1)
      text = `${text.trimEnd()}…`
    }
  }
  b.fillStyle = a.farbe
  b.textAlign = a.lage ?? 'left'
  b.fillText(text, x, y)
  return b.measureText(text).width
}

/** Umbrochener Text, höchstens `zeilen` Zeilen */
export function absatz(b: Brett, text: string, x: number, y: number, breite: number, zeilen: number, hoehe: number, a: TextArt): void {
  b.font = `${a.dicke ?? 500} ${a.schmal ? 'condensed ' : ''}${a.groesse}px ${SCHRIFT}`
  const worte = text.replace(/\s+/g, ' ').trim().split(' ')
  let zeile = ''
  let nr = 0
  for (let i = 0; i < worte.length; i++) {
    const probe = zeile ? `${zeile} ${worte[i]}` : (worte[i] ?? '')
    if (b.measureText(probe).width <= breite || !zeile) {
      zeile = probe
      continue
    }
    if (nr === zeilen - 1) {
      schreibe(b, `${zeile} ${worte.slice(i).join(' ')}`, x, y + nr * hoehe, { ...a, breite })
      return
    }
    schreibe(b, zeile, x, y + nr * hoehe, { ...a, breite })
    zeile = worte[i] ?? ''
    nr++
  }
  if (zeile) schreibe(b, zeile, x, y + nr * hoehe, { ...a, breite })
}

/** Textmarker-Strich: Parallelogramm, an offenen Enden schräg */
export function strich(b: Brett, x: number, y: number, w: number, h: number, farbe: string, schraeg: number, links = true, rechts = true): void {
  b.fillStyle = farbe
  b.beginPath()
  b.moveTo(x + (links ? schraeg : 0), y)
  b.lineTo(x + w, y)
  b.lineTo(x + w - (rechts ? schraeg : 0), y + h)
  b.lineTo(x, y + h)
  b.closePath()
  b.fill()
}

export function eckig(b: Brett, x: number, y: number, w: number, h: number, r: [number, number, number, number], farbe: string): void {
  const [a, c, d, e] = r
  b.fillStyle = farbe
  b.beginPath()
  b.moveTo(x + a, y)
  b.lineTo(x + w - c, y)
  b.quadraticCurveTo(x + w, y, x + w, y + c)
  b.lineTo(x + w, y + h - d)
  b.quadraticCurveTo(x + w, y + h, x + w - d, y + h)
  b.lineTo(x + e, y + h)
  b.quadraticCurveTo(x, y + h, x, y + h - e)
  b.lineTo(x, y + a)
  b.quadraticCurveTo(x, y, x + a, y)
  b.closePath()
  b.fill()
}

export const alsBlob = (b: Brett, art: 'image/png' | 'image/jpeg', guete = 0.93): Promise<Blob> =>
  new Promise((ja, nein) => b.canvas.toBlob((x) => (x ? ja(x) : nein(new Error('Bild konnte nicht erzeugt werden'))), art, guete))
