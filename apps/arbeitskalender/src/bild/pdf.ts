// Kleinste sinnvolle PDF-Datei: je Seite ein Bild in Druckauflösung. So sieht das PDF auf jedem Gerät gleich aus.

export interface PdfSeite {
  jpeg: Uint8Array
  breite: number
  hoehe: number
}

const A4 = [841.89, 595.28] as const

export function machePdf(seiten: PdfSeite[], titel: string): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder()
  const teile: Uint8Array[] = []
  const stellen: number[] = []
  let laenge = 0
  const roh = (b: Uint8Array) => {
    teile.push(b)
    laenge += b.length
  }
  const text = (s: string) => roh(enc.encode(s))
  const objekt = (nr: number, inhalt: () => void) => {
    stellen[nr] = laenge
    text(`${nr} 0 obj\n`)
    inhalt()
    text('\nendobj\n')
  }
  // Titel als UTF-16, damit Umlaute stimmen
  const utf16 = `<FEFF${Array.from({ length: titel.length }, (_, i) => titel.charCodeAt(i).toString(16).padStart(4, '0')).join('')}>`
  text('%PDF-1.4\n')
  roh(new Uint8Array([37, 226, 227, 207, 211, 10]))
  const nr = (i: number, n: number) => 4 + i * 3 + n
  objekt(1, () => text('<</Type/Catalog/Pages 2 0 R/Lang(de-DE)>>'))
  objekt(2, () => text(`<</Type/Pages/Count ${seiten.length}/Kids[${seiten.map((_, i) => `${nr(i, 0)} 0 R`).join(' ')}]>>`))
  objekt(3, () => text(`<</Title ${utf16}/Producer(Arbeitskalender)>>`))
  seiten.forEach((s, i) => {
    const [b, h] = s.breite >= s.hoehe ? A4 : [A4[1], A4[0]]
    const strom = `q ${b} 0 0 ${h} 0 0 cm /B Do Q`
    objekt(nr(i, 0), () => text(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${b} ${h}]/Resources<</XObject<</B ${nr(i, 2)} 0 R>>>>/Contents ${nr(i, 1)} 0 R>>`))
    objekt(nr(i, 1), () => text(`<</Length ${strom.length}>>stream\n${strom}\nendstream`))
    objekt(nr(i, 2), () => {
      text(`<</Type/XObject/Subtype/Image/Width ${s.breite}/Height ${s.hoehe}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${s.jpeg.length}>>stream\n`)
      roh(s.jpeg)
      text('\nendstream')
    })
  })
  const anzahl = 4 + seiten.length * 3
  const xref = laenge
  text(`xref\n0 ${anzahl}\n0000000000 65535 f \n`)
  for (let i = 1; i < anzahl; i++) text(`${String(stellen[i] ?? 0).padStart(10, '0')} 00000 n \n`)
  text(`trailer\n<</Size ${anzahl}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${xref}\n%%EOF\n`)
  const aus = new Uint8Array(laenge)
  let p = 0
  for (const t of teile) {
    aus.set(t, p)
    p += t.length
  }
  return aus
}
