// Rechnen mit einer einzelnen Schicht: Dauer, Pause, Nacht-, Sonntags- und Feiertagsanteil.

import type { Datum } from './datum.ts'
import { wochentag } from './datum.ts'
import type { FeiertagSuche } from './feiertage.ts'
import type { Eintrag, Messung, Vorlage } from './modell.ts'
import {
  MINUTE, minutenAnTagen, minutenImFenster, schichtSpanne, spannenMinuten,
  type Minuten, type Spanne, type Zeitpunkt,
} from './zeit.ts'

/**
 * Vorschlag für die Pause nach § 4 Arbeitszeitgesetz: mehr als 6 Stunden Arbeit → 30 Minuten,
 * mehr als 9 Stunden Arbeit → 45 Minuten. „Arbeit“ ist dabei die Zeit ohne Pause.
 */
export function pausenVorschlag(anwesend: Minuten): 0 | 30 | 45 {
  if (anwesend - 30 > 9 * 60) return 45
  if (anwesend > 6 * 60) return 30
  return 0
}

/** Dauer auf der Uhr (ohne Zeitumstellung) – für Vorlagen, die zu keinem bestimmten Tag gehören. */
export const uhrDauer = (von: Minuten, bis: Minuten): Minuten => (bis <= von ? bis + 1440 - von : bis - von)

export const hatZeiten = <T extends { von: Minuten | null; bis: Minuten | null }>(x: T): x is T & { von: Minuten; bis: Minuten } =>
  x.von !== null && x.bis !== null

/** Netto-Stunden einer Vorlage, z. B. 14:00–22:00 mit 30 Minuten Pause → 450 */
export function vorlagenDauer(v: Pick<Vorlage, 'von' | 'bis' | 'pause'>): Minuten | null {
  return hatZeiten(v) ? Math.max(0, uhrDauer(v.von, v.bis) - v.pause) : null
}

export function geplanteSpanne(e: Pick<Eintrag, 'von' | 'bis'>, d: Datum): Spanne | null {
  return hatZeiten(e) ? schichtSpanne(d, e.von, e.bis) : null
}

/** Geplante Netto-Arbeitszeit – mit Zeitumstellung (Nachtschicht im März 1 Stunde kürzer, im Oktober länger). */
export function geplanteMinuten(e: Pick<Eintrag, 'von' | 'bis' | 'pause'>, d: Datum): Minuten {
  const s = geplanteSpanne(e, d)
  return s ? Math.max(0, spannenMinuten(s) - e.pause) : 0
}

export function gemessenePause(m: Messung, jetzt: Zeitpunkt): Minuten {
  if (m.pauseVonHand !== undefined) return m.pauseVonHand
  const ende = m.bis ?? jetzt
  let summe = 0
  for (const p of m.pausen) summe += Math.max(0, Math.min(p.bis ?? ende, ende) - Math.max(p.von, m.von))
  return summe / MINUTE
}

export function gemesseneMinuten(m: Messung, jetzt: Zeitpunkt): Minuten {
  return Math.max(0, ((m.bis ?? jetzt) - m.von) / MINUTE - gemessenePause(m, jetzt))
}

/** Arbeitszeit als Abschnitte mit Gewicht: Ist die Lage der Pause unbekannt, wird sie gleichmäßig verteilt. */
export interface Abschnitt {
  spanne: Spanne
  gewicht: number
}

export function planAbschnitte(e: Pick<Eintrag, 'von' | 'bis' | 'pause'>, d: Datum): Abschnitt[] {
  const s = geplanteSpanne(e, d)
  if (!s) return []
  const brutto = spannenMinuten(s)
  return brutto <= 0 ? [] : [{ spanne: s, gewicht: Math.max(0, brutto - e.pause) / brutto }]
}

export function istAbschnitte(m: Messung): Abschnitt[] {
  if (m.bis === null || m.bis <= m.von) return []
  const brutto = (m.bis - m.von) / MINUTE
  if (m.pauseVonHand !== undefined) return [{ spanne: [m.von, m.bis], gewicht: Math.max(0, brutto - m.pauseVonHand) / brutto }]
  const aus: Abschnitt[] = []
  let ab = m.von
  for (const p of [...m.pausen].sort((x, y) => x.von - y.von)) {
    const von = Math.min(Math.max(p.von, ab), m.bis)
    if (von > ab) aus.push({ spanne: [ab, von], gewicht: 1 })
    ab = Math.max(ab, Math.min(p.bis ?? m.bis, m.bis))
  }
  if (m.bis > ab) aus.push({ spanne: [ab, m.bis], gewicht: 1 })
  return aus
}

export interface Anteile {
  gesamt: Minuten
  nacht: Minuten
  sonntag: Minuten
  feiertag: Minuten
}

export function anteile(abschnitte: Abschnitt[], feiertag: FeiertagSuche, nachtVon: Minuten, nachtBis: Minuten): Anteile {
  const a: Anteile = { gesamt: 0, nacht: 0, sonntag: 0, feiertag: 0 }
  for (const { spanne, gewicht } of abschnitte) {
    a.gesamt += spannenMinuten(spanne) * gewicht
    a.nacht += minutenImFenster(spanne, nachtVon, nachtBis) * gewicht
    a.sonntag += minutenAnTagen(spanne, (d) => wochentag(d) === 6) * gewicht
    a.feiertag += minutenAnTagen(spanne, (d) => feiertag(d) !== undefined) * gewicht
  }
  return a
}

/** Minuten, die weder Sonntag noch Feiertag doppelt zählen – für „nur der höhere Zuschlag gilt“. */
export function sonntagUndFeiertag(abschnitte: Abschnitt[], feiertag: FeiertagSuche): { nurSonntag: Minuten; nurFeiertag: Minuten; beides: Minuten } {
  const aus = { nurSonntag: 0, nurFeiertag: 0, beides: 0 }
  for (const { spanne, gewicht } of abschnitte) {
    aus.nurSonntag += minutenAnTagen(spanne, (d) => wochentag(d) === 6 && !feiertag(d)) * gewicht
    aus.nurFeiertag += minutenAnTagen(spanne, (d) => wochentag(d) !== 6 && !!feiertag(d)) * gewicht
    aus.beides += minutenAnTagen(spanne, (d) => wochentag(d) === 6 && !!feiertag(d)) * gewicht
  }
  return aus
}

export type Tageszeit = 'frueh' | 'tag' | 'spaet' | 'nacht'

/** Früh, Tag, Spät oder Nacht – für Zeiten, die ohne Vorlage eingetragen wurden. */
export function tageszeit(von: Minuten, bis: Minuten): Tageszeit {
  const dauer = uhrDauer(von, bis)
  const ende = von + dauer
  // Nachtarbeit im Sinn des Gesetzes: mehr als 2 Stunden zwischen 23 und 6 Uhr
  const nacht = Math.max(0, Math.min(ende, 1440 + 360) - Math.max(von, 1380)) + Math.max(0, Math.min(ende, 360) - von)
  if (nacht > 120) return 'nacht'
  if (von < 450 && ende <= 1020) return 'frueh'
  if (ende > 1140 && von >= 600) return 'spaet'
  return 'tag'
}

export const TAGESZEIT_NAMEN: Record<Tageszeit, { name: string; kuerzel: string }> = {
  frueh: { name: 'Früh', kuerzel: 'F' },
  tag: { name: 'Tag', kuerzel: 'T' },
  spaet: { name: 'Spät', kuerzel: 'S' },
  nacht: { name: 'Nacht', kuerzel: 'N' },
}
