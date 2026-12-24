// Kalendertage als Text 'JJJJ-MM-TT' – unabhängig von Uhrzeit und Zeitzone des Geräts.
// Gerechnet wird über die Nummer des Tages seit dem 1.1.1970.

export type Datum = string
/** 'JJJJ-MM' */
export type Monat = string

const TAG_MS = 86_400_000

export const WOCHENTAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'] as const
export const WOCHENTAGE_KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'] as const
export const MONATE = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
] as const
export const MONATE_KURZ = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'] as const

export function istDatum(x: unknown): x is Datum {
  return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && ausTagNr(tagNr(x)) === x
}

export function tagNr(d: Datum): number {
  return Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10))) / TAG_MS
}

export function ausTagNr(n: number): Datum {
  const d = new Date(n * TAG_MS)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
}

export function datumAus(jahr: number, monat1: number, tag: number): Datum {
  return ausTagNr(Date.UTC(jahr, monat1 - 1, tag) / TAG_MS)
}

export const plusTage = (d: Datum, n: number): Datum => ausTagNr(tagNr(d) + n)
export const tageZwischen = (von: Datum, bis: Datum): number => tagNr(bis) - tagNr(von)

/** 0 = Montag … 6 = Sonntag */
export function wochentag(d: Datum): number {
  return (((tagNr(d) + 3) % 7) + 7) % 7
}

export const montagVon = (d: Datum): Datum => plusTage(d, -wochentag(d))

export const jahrVon = (d: Datum): number => Number(d.slice(0, 4))
export const monatVon = (d: Datum): Monat => d.slice(0, 7)
export const tagVon = (d: Datum): number => Number(d.slice(8, 10))
export const ersterVon = (m: Monat): Datum => `${m}-01`
export const letzterVon = (m: Monat): Datum => plusTage(ersterVon(monatPlus(m, 1)), -1)
export const tageImMonat = (m: Monat): number => tagVon(letzterVon(m))

export function monatPlus(m: Monat, n: number): Monat {
  const gesamt = Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1 + n
  return `${String(Math.floor(gesamt / 12)).padStart(4, '0')}-${String((((gesamt % 12) + 12) % 12) + 1).padStart(2, '0')}`
}

export function monateZwischen(von: Monat, bis: Monat): number {
  return (Number(bis.slice(0, 4)) - Number(von.slice(0, 4))) * 12 + Number(bis.slice(5, 7)) - Number(von.slice(5, 7))
}

/** Alle Tage von … bis einschließlich. */
export function tageVonBis(von: Datum, bis: Datum): Datum[] {
  const a = tagNr(von)
  const b = tagNr(bis)
  const aus: Datum[] = []
  for (let n = a; n <= b; n++) aus.push(ausTagNr(n))
  return aus
}

export const tageDesMonats = (m: Monat): Datum[] => tageVonBis(ersterVon(m), letzterVon(m))

/** Das Monatsblatt: volle Wochen (Mo–So), die den Monat bedecken – 4 bis 6 Reihen. */
export function wochenDesMonats(m: Monat): Datum[][] {
  const wochen: Datum[][] = []
  const ende = letzterVon(m)
  for (let mo = montagVon(ersterVon(m)); mo <= ende; mo = plusTage(mo, 7)) wochen.push(tageVonBis(mo, plusTage(mo, 6)))
  return wochen
}

/** Kalenderwoche nach ISO 8601 (Woche 1 enthält den ersten Donnerstag). */
export function kalenderwoche(d: Datum): { kw: number; jahr: number } {
  const donnerstag = plusTage(montagVon(d), 3)
  const jahr = jahrVon(donnerstag)
  return { kw: Math.floor(tageZwischen(`${jahr}-01-01`, donnerstag) / 7) + 1, jahr }
}
