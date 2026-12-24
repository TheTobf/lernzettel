// Der Monatsplan als Bild: hochkant zum Verschicken, quer (A4) zum Drucken. Gleiche Striche wie in der App.
import { kalenderwoche, monatVon, plusTage, tagVon, WOCHENTAGE, WOCHENTAGE_KURZ, wochenDesMonats, wochentag, type Datum, type Monat } from '../kern/datum.ts'
import type { FeiertagSuche } from '../kern/feiertage.ts'
import { datumZahl, monatLang, zeitraum } from '../kern/format.ts'
import type { Farbwelt, Tag, Vorlage } from '../kern/modell.ts'
import { hatZeiten } from '../kern/schicht.ts'
import { farben } from '../farben/farben.ts'
import { streifen, type Streifen } from '../ui/Monatsblatt.tsx'
import { absatz, eckig, neuesBrett, schreibe, schriftBereit, strich, type Brett } from './malbrett.ts'

export interface BildAuftrag {
  monat: Monat
  tage: ReadonlyMap<Datum, Tag>
  vorlagen: readonly Vorlage[]
  feiertag: FeiertagSuche
  welt: Farbwelt
  /** steht oben rechts, leer = nichts */
  name: string
  stand: Datum
  krankZeigen: boolean
  notizenZeigen: boolean
}

/** Krank erscheint auf dem Bild als „frei“, wenn es nicht ausdrücklich gezeigt werden soll. */
function fuersBild(t: Tag | undefined, a: BildAuftrag): Tag | undefined {
  if (!t || a.krankZeigen) return t
  return { ...t, eintraege: t.eintraege.map((e) => (e.art === 'krank' ? { ...e, art: 'frei' as const } : e)) }
}

interface Mass {
  x: number; y: number; zelleB: number; zelleH: number; nr: number; kuerzel: number; zeit: number; schraeg: number; kopf: number; rand: number
}

function raster(b: Brett, a: BildAuftrag, m: Mass, quer: boolean): void {
  const f = farben(a.welt, false)
  const vorlagen = new Map(a.vorlagen.map((v) => [v.id, v]))
  const einzel = (d: Datum): string => {
    const s = monatVon(d) === a.monat ? streifen(fuersBild(a.tage.get(d), a), vorlagen) : []
    return s.length === 1 ? (s[0]?.schluessel ?? '') : ''
  }
  wochenDesMonats(a.monat).forEach((woche, w) => {
    const y = m.y + w * m.zelleH
    b.fillStyle = f.linie
    b.fillRect(m.x, y - 1, m.zelleB * 7, 2)
    woche.forEach((d, i) => {
      if (monatVon(d) !== a.monat) return
      const x = m.x + i * m.zelleB
      const fei = a.feiertag(d)
      const t = fuersBild(a.tage.get(d), a)
      const rot = wochentag(d) === 6 || fei
      const nrB = schreibe(b, String(tagVon(d)), x + m.rand, y + m.kopf * 0.78, { groesse: m.nr, dicke: 700, farbe: rot ? f.rot : f.tinte })
      const neben = x + m.rand + nrB + m.rand
      if (fei && quer) schreibe(b, fei.name, neben, y + m.kopf * 0.76, { groesse: m.nr * 0.6, dicke: 600, schmal: true, farbe: f.rot, breite: m.zelleB - nrB - m.rand * 3 })
      else if (i === 0 && quer) schreibe(b, `KW ${kalenderwoche(d).kw}`, x + m.zelleB - m.rand, y + m.kopf * 0.76, { groesse: m.nr * 0.55, dicke: 500, farbe: f.tinte2, lage: 'right' })
      const s = streifen(t, vorlagen).slice(0, 3)
      const mitNotiz = a.notizenZeigen && !!t?.notiz && quer
      const platz = m.zelleH - m.kopf - m.rand - (mitNotiz ? m.nr * 1.55 : 0)
      s.forEach((x0, n) => zeichneStreifen(b, x0, f, {
        x: x + (i > 0 && s.length === 1 && einzel(plusTage(d, -1)) === x0.schluessel ? 0 : 3), y: y + m.kopf + (n * platz) / s.length,
        w: m.zelleB - (i > 0 && s.length === 1 && einzel(plusTage(d, -1)) === x0.schluessel ? 0 : 3) - (i < 6 && s.length === 1 && einzel(plusTage(d, 1)) === x0.schluessel ? -0.6 : 3),
        h: platz / s.length - (s.length > 1 ? 4 : 0),
        links: !(i > 0 && s.length === 1 && einzel(plusTage(d, -1)) === x0.schluessel), rechts: !(i < 6 && s.length === 1 && einzel(plusTage(d, 1)) === x0.schluessel),
      }, m, s.length > 1))
      if (mitNotiz && t?.notiz) absatz(b, t.notiz, x + m.rand, y + m.zelleH - m.rand - m.nr * 0.95, m.zelleB - 2 * m.rand, 2, m.nr * 0.72, { groesse: m.nr * 0.62, dicke: 500, schmal: true, farbe: f.tinte })
    })
  })
}

function zeichneStreifen(b: Brett, s: Streifen, f: ReturnType<typeof farben>, p: { x: number; y: number; w: number; h: number; links: boolean; rechts: boolean }, m: Mass, klein: boolean): void {
  const x = p.x + m.schraeg + m.rand * 0.5
  if (s.art === 'frei') {
    schreibe(b, 'frei', p.x + m.rand, p.y + p.h / 2 + m.zeit * 0.35, { groesse: m.zeit, dicke: 600, farbe: f.tinte2 })
    return
  }
  const stift = f.stifte[s.farbe]
  strich(b, p.x, p.y, p.w, p.h, stift.flaeche, m.schraeg, p.links, p.rechts)
  const breite = p.w - m.schraeg * 2 - m.rand
  if (klein) {
    const w = schreibe(b, s.kuerzel, x, p.y + p.h / 2 + m.zeit * 0.36, { groesse: m.zeit * 1.1, dicke: 800, farbe: stift.schrift })
    schreibe(b, s.zeit, x + w + m.rand * 0.7, p.y + p.h / 2 + m.zeit * 0.34, { groesse: m.zeit * 0.92, dicke: 600, schmal: true, farbe: stift.schrift, breite: breite - w - m.rand * 0.7 })
    return
  }
  const mitte = p.y + p.h / 2
  schreibe(b, s.kuerzel, x, mitte - m.zeit * 0.12, { groesse: m.kuerzel, dicke: 800, farbe: stift.schrift, breite })
  schreibe(b, s.zeit, x, mitte + m.zeit * 1.02, { groesse: m.zeit, dicke: 600, schmal: true, farbe: stift.schrift, breite: breite + m.schraeg })
}

/** Welche Schichten kommen vor? Für die Legende unter dem Blatt. */
function legende(a: BildAuftrag): { s: Streifen; text: string; von: number }[] {
  const vorlagen = new Map(a.vorlagen.map((v) => [v.id, v]))
  const aus = new Map<string, { s: Streifen; text: string; von: number }>()
  for (const [d, t] of a.tage) {
    if (monatVon(d) !== a.monat) continue
    const x = fuersBild(t, a)
    streifen(x, vorlagen).forEach((s) => {
      if (s.art === 'frei' || s.art === 'krank' || aus.has(s.schluessel)) return
      const e = x?.eintraege.find((y) => (s.art === 'arbeit' ? `${y.vorlageId}${y.von}-${y.bis}` === s.schluessel : y.art === s.art))
      aus.set(s.schluessel, { s, text: s.art === 'arbeit' && e && hatZeiten(e) ? zeitraum(e.von, e.bis) : '', von: e?.von ?? 0 })
    })
  }
  return [...aus.values()].sort((x, y) => (x.s.art === y.s.art ? x.von - y.von : x.s.art === 'arbeit' ? -1 : 1)).slice(0, 12)
}

function zeichneLegende(b: Brett, liste: ReturnType<typeof legende>, x: number, y: number, breite: number, spalten: number, hoehe: number, f: ReturnType<typeof farben>, groesse: number): void {
  const spalte = breite / spalten
  liste.forEach(({ s, text }, i) => {
    const px = x + (i % spalten) * spalte
    const py = y + Math.floor(i / spalten) * hoehe
    const stift = f.stifte[s.farbe]
    strich(b, px, py, groesse * 2, groesse * 1.45, stift.flaeche, groesse * 0.28)
    schreibe(b, s.kuerzel, px + groesse, py + groesse * 1.07, { groesse: groesse * 0.95, dicke: 800, farbe: stift.schrift, lage: 'center', breite: groesse * 1.5 })
    const w = schreibe(b, s.name, px + groesse * 2.45, py + groesse * 1.05, { groesse, dicke: 700, farbe: f.tinte, breite: spalte * 0.5 })
    if (text) schreibe(b, text, px + groesse * 2.45 + w + groesse * 0.5, py + groesse * 1.05, { groesse: groesse * 0.95, dicke: 500, schmal: true, farbe: f.tinte2, breite: Math.max(40, spalte - groesse * 3.6 - w) })
  })
}

export async function zeichneMonat(a: BildAuftrag, format: 'hoch' | 'quer'): Promise<Brett> {
  await schriftBereit()
  const f = farben(a.welt, false)
  const reihen = wochenDesMonats(a.monat).length
  const leg = legende(a)
  if (format === 'hoch') {
    const B = 1080
    const zelleH = 168
    const spalten = 2
    const legH = leg.length ? Math.ceil(leg.length / spalten) * 58 + 26 : 0
    const oben = 236
    const H = oben + reihen * zelleH + 34 + legH + 62
    const b = neuesBrett(B, H)
    b.fillStyle = f.wand
    b.fillRect(0, 0, B, H)
    schreibe(b, monatLang(a.monat), 44, 112, { groesse: 88, dicke: 800, farbe: f.tinte, breite: a.name ? 620 : 980 })
    if (a.name) schreibe(b, `Plan von ${a.name}`, B - 44, 110, { groesse: 40, dicke: 600, farbe: f.tinte, lage: 'right', breite: 380 })
    eckig(b, 0, 158, B, H - 158, [44, 44, 0, 0], f.blatt)
    const x = 26
    const zelleB = (B - 2 * x) / 7
    WOCHENTAGE_KURZ.forEach((t, i) => schreibe(b, t, x + i * zelleB + 10, oben - 20, { groesse: 30, dicke: 650, farbe: i === 6 ? f.rot : f.tinte2 }))
    raster(b, a, { x, y: oben, zelleB, zelleH, nr: 33, kuerzel: 46, zeit: 30, schraeg: 11, kopf: 48, rand: 10 }, false)
    zeichneLegende(b, leg, 44, oben + reihen * zelleH + 34, B - 88, spalten, 58, f, 30)
    schreibe(b, `Stand ${datumZahl(a.stand)}`, B - 44, H - 30, { groesse: 25, dicke: 500, farbe: f.tinte2, lage: 'right' })
    return b
  }
  // A4 quer, rund 200 dpi, weißes Papier und genug Rand für jeden Drucker
  const B = 2338
  const H = 1654
  const b = neuesBrett(B, H)
  b.fillStyle = '#ffffff'
  b.fillRect(0, 0, B, H)
  const x = 90
  const legZeilen = Math.ceil(leg.length / 4)
  schreibe(b, monatLang(a.monat), x, 176, { groesse: 112, dicke: 800, farbe: f.tinte })
  if (a.name) schreibe(b, `Plan von ${a.name}`, B - x, 172, { groesse: 52, dicke: 600, farbe: f.tinte, lage: 'right', breite: 900 })
  const oben = 272
  const unten = H - 84 - legZeilen * 58 - 30
  const zelleB = (B - 2 * x) / 7
  WOCHENTAGE.forEach((t, i) => schreibe(b, t, x + i * zelleB + 14, oben - 20, { groesse: 32, dicke: 650, farbe: i === 6 ? f.rot : f.tinte2 }))
  raster(b, a, { x, y: oben, zelleB, zelleH: (unten - oben) / reihen, nr: 40, kuerzel: 56, zeit: 38, schraeg: 15, kopf: 58, rand: 14 }, true)
  b.fillStyle = f.linie
  b.fillRect(x, unten - 1, zelleB * 7, 2)
  zeichneLegende(b, leg, x, unten + 28, B - 2 * x, 4, 58, f, 32)
  schreibe(b, `Stand ${datumZahl(a.stand)}`, B - x, H - 52, { groesse: 26, dicke: 500, farbe: f.tinte2, lage: 'right' })
  return b
}
