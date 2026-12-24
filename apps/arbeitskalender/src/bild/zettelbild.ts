// Stundenzettel als A4-Seite, hochkant, mit Platz für zwei Unterschriften
import type { Monat } from '../kern/datum.ts'
import { datumKurz, datumZahl, dauer, komma, monatLang } from '../kern/format.ts'
import type { Stundenzettel } from '../kern/csv.ts'
import { neuesBrett, schreibe, schriftBereit, type Brett } from './malbrett.ts'

export async function zeichneZettel(z: Stundenzettel, o: { monat: Monat; name: string; job: string; stand: string }): Promise<Brett> {
  await schriftBereit()
  const B = 1654
  const H = 2339
  const b = neuesBrett(B, H)
  const tinte = '#1b2126'
  const leise = '#535d66'
  b.fillStyle = '#ffffff'
  b.fillRect(0, 0, B, H)
  const x = 100
  schreibe(b, `Stundenzettel ${monatLang(o.monat)}`, x, 156, { groesse: 62, dicke: 800, farbe: tinte })
  schreibe(b, `Name: ${o.name || '______________________________'}`, x, 222, { groesse: 32, dicke: 500, farbe: tinte, breite: 720 })
  if (o.job) schreibe(b, `Job: ${o.job}`, B - x, 222, { groesse: 32, dicke: 500, farbe: tinte, lage: 'right', breite: 640 })
  const spalten: [string, number, CanvasTextAlign][] = [['Tag', x + 10, 'left'], ['Beginn', x + 330, 'right'], ['Ende', x + 480, 'right'], ['Pause', x + 640, 'right'], ['Stunden', x + 820, 'right'], ['Bemerkung', x + 880, 'left']]
  const oben = 290
  const platz = H - oben - 420
  const hoehe = Math.min(52, platz / (z.zeilen.length + 1))
  const g = Math.min(28, hoehe * 0.58)
  for (const [t, sx, lage] of spalten) schreibe(b, t, sx, oben, { groesse: g, dicke: 700, farbe: tinte, lage })
  b.fillStyle = tinte
  b.fillRect(x, oben + hoehe * 0.32, B - 2 * x, 3)
  let vorher = ''
  z.zeilen.forEach((r, i) => {
    const y = oben + (i + 1) * hoehe + 4
    if (r.wochentag === 'So' || r.wochentag === 'Sa') {
      b.fillStyle = '#f1f3f4'
      b.fillRect(x, y - hoehe * 0.66, B - 2 * x, hoehe)
    }
    if (r.datum !== vorher) schreibe(b, `${r.wochentag}, ${datumKurz(r.datum)}`, x + 10, y, { groesse: g, dicke: 600, farbe: tinte })
    vorher = r.datum
    const wert = (t: string, nr: number) => t && schreibe(b, t, spalten[nr]?.[1] ?? 0, y, { groesse: g, dicke: 500, farbe: tinte, lage: 'right' })
    wert(r.beginn, 1)
    wert(r.ende, 2)
    if (r.pause !== null) wert(`${r.pause} Min`, 3)
    if (r.minuten !== null) wert(dauer(r.minuten), 4)
    const stern = r.herkunft === 'kommt' ? ' *' : ''
    if (r.bemerkung || stern) schreibe(b, `${r.bemerkung}${stern}`, x + 880, y, { groesse: g, dicke: 500, farbe: leise, breite: B - x - (x + 880) - 8 })
    b.fillStyle = '#d9dee2'
    b.fillRect(x, y + hoehe * 0.33, B - 2 * x, 1)
  })
  const y = oben + (z.zeilen.length + 1) * hoehe + 34
  schreibe(b, 'Summe', x + 10, y, { groesse: 34, dicke: 800, farbe: tinte })
  schreibe(b, `${dauer(z.gesamt)} Std`, x + 820, y, { groesse: 34, dicke: 800, farbe: tinte, lage: 'right' })
  schreibe(b, `= ${komma(z.gesamt / 60, 2)} Stunden`, x + 880, y, { groesse: 30, dicke: 500, farbe: leise })
  const hinweise = [z.hatKommende ? '* noch geplant, nicht gearbeitet' : '', z.hatPlanzeiten ? 'Nicht gestempelte Zeiten stehen so da, wie sie geplant waren.' : ''].filter(Boolean).join('   ')
  if (hinweise) schreibe(b, hinweise, x + 10, y + 46, { groesse: 25, dicke: 500, farbe: leise, breite: B - 2 * x })
  for (const [sx, t] of [[x, 'Datum, Unterschrift Arbeitnehmer/in'], [B / 2 + 40, 'Datum, Unterschrift Arbeitgeber/in']] as const) {
    b.fillStyle = tinte
    b.fillRect(sx, H - 150, B / 2 - x - 40, 2)
    schreibe(b, t, sx, H - 112, { groesse: 25, dicke: 500, farbe: leise })
  }
  schreibe(b, `Stand ${datumZahl(o.stand)}`, B - x, H - 54, { groesse: 22, dicke: 500, farbe: leise, lage: 'right' })
  return b
}
