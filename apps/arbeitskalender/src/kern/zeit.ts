// Deutsche Ortszeit (Europe/Berlin) – mit eigener Sommerzeitregel, damit die App überall gleich rechnet,
// auch wenn das Handy im Urlaub auf eine andere Zeitzone gestellt ist.

import { ausTagNr, plusTage, tagNr, type Datum } from './datum.ts'

/** Minuten nach Mitternacht (0–1439) oder eine Dauer in Minuten. */
export type Minuten = number
/** Zeitpunkt in Millisekunden seit 1.1.1970 (UTC). */
export type Zeitpunkt = number

export const MINUTE = 60_000
export const STUNDE = 60 * MINUTE
const TAG = 24 * STUNDE

/** Letzter Sonntag im Monat (0–11), 01:00 UTC – dann wird in der EU umgestellt. */
function umstellung(jahr: number, monat0: number): Zeitpunkt {
  const letzter = Date.UTC(jahr, monat0 + 1, 0)
  return letzter - new Date(letzter).getUTCDay() * TAG + STUNDE
}

const grenzen = new Map<number, [Zeitpunkt, Zeitpunkt]>()

/** Abstand Berlin–UTC in Minuten: 60 (Winter) oder 120 (Sommer). */
export function berlinVersatz(t: Zeitpunkt): 60 | 120 {
  const jahr = new Date(t).getUTCFullYear()
  let g = grenzen.get(jahr)
  if (!g) grenzen.set(jahr, (g = [umstellung(jahr, 2), umstellung(jahr, 9)]))
  return t >= g[0] && t < g[1] ? 120 : 60
}

/**
 * Ortszeit → Zeitpunkt. Minuten dürfen über 1440 hinausgehen (nächster Tag).
 * Doppelte Stunde im Oktober: die erste zählt. Fehlende Stunde im März: es wird entsprechend später.
 */
export function zeitpunkt(d: Datum, minuten: Minuten): Zeitpunkt {
  const lokal = tagNr(d) * TAG + minuten * MINUTE
  const sommer = lokal - 120 * MINUTE
  return berlinVersatz(sommer) === 120 ? sommer : lokal - 60 * MINUTE
}

/** Zeitpunkt → Ortszeit in Berlin. */
export function ortszeit(t: Zeitpunkt): { datum: Datum; minuten: Minuten } {
  const lokal = t + berlinVersatz(t) * MINUTE
  const nr = Math.floor(lokal / TAG)
  return { datum: ausTagNr(nr), minuten: Math.floor((lokal - nr * TAG) / MINUTE) }
}

export const heute = (jetzt: Zeitpunkt): Datum => ortszeit(jetzt).datum

/** [Beginn, Ende) als Zeitpunkte. */
export type Spanne = [Zeitpunkt, Zeitpunkt]

/** Endet eine Schicht erst am nächsten Tag? Gleiche Uhrzeit heißt: 24 Stunden. */
export const ueberMitternacht = (von: Minuten, bis: Minuten): boolean => bis <= von

export function schichtSpanne(d: Datum, von: Minuten, bis: Minuten): Spanne {
  return [zeitpunkt(d, von), zeitpunkt(ueberMitternacht(von, bis) ? plusTage(d, 1) : d, bis)]
}

export const spannenMinuten = ([a, b]: Spanne): Minuten => Math.max(0, (b - a) / MINUTE)

export function ueberlappung([a, b]: Spanne, [c, d]: Spanne): Minuten {
  return Math.max(0, Math.min(b, d) - Math.max(a, c)) / MINUTE
}

/** Alle Kalendertage (Ortszeit), die eine Spanne berührt. */
export function beruehrteTage([a, b]: Spanne): Datum[] {
  if (b <= a) return [heute(a)]
  const aus: Datum[] = []
  const ende = heute(b - 1)
  for (let d = heute(a); d <= ende; d = plusTage(d, 1)) aus.push(d)
  return aus
}

export const ganzerTag = (d: Datum): Spanne => [zeitpunkt(d, 0), zeitpunkt(plusTage(d, 1), 0)]

/** Minuten einer Spanne, die in ein tägliches Fenster fallen (z. B. Nacht 23:00–6:00, auch über Mitternacht). */
export function minutenImFenster(s: Spanne, von: Minuten, bis: Minuten): Minuten {
  let summe = 0
  const erster = plusTage(heute(s[0]), -1)
  const letzter = heute(Math.max(s[0], s[1] - 1))
  for (let d = erster; d <= letzter; d = plusTage(d, 1)) summe += ueberlappung(s, schichtSpanne(d, von, bis))
  return summe
}

/** Minuten einer Spanne an Tagen, für die `zaehlt` wahr ist (z. B. Sonntage, Feiertage). */
export function minutenAnTagen(s: Spanne, zaehlt: (d: Datum) => boolean): Minuten {
  let summe = 0
  for (const d of beruehrteTage(s)) if (zaehlt(d)) summe += ueberlappung(s, ganzerTag(d))
  return summe
}
