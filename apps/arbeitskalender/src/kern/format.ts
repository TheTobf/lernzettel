// Zahlen, Zeiten und Tage so schreiben, wie man sie auf Deutsch liest.

import { jahrVon, MONATE, tagVon, WOCHENTAGE, WOCHENTAGE_KURZ, wochentag, type Datum, type Monat, tageZwischen } from './datum.ts'
import type { Minuten, Zeitpunkt } from './zeit.ts'
import { heute, ortszeit } from './zeit.ts'

const MINUS = '−'
/** geschütztes Leerzeichen: Zahl und Einheit bleiben zusammen */
const NB = '\u00a0'

/** 930 → „15:30“ */
export const uhr = (m: Minuten): string => `${Math.floor((m % 1440) / 60)}:${String(Math.round(m) % 60).padStart(2, '0')}`

/** 360 → „6“, 390 → „6:30“ – für die engen Felder im Monatsblatt */
export const uhrKnapp = (m: Minuten): string => (m % 60 === 0 ? String(Math.floor((m % 1440) / 60)) : uhr(m))

export const zeitraum = (von: Minuten, bis: Minuten): string => `${uhr(von)}–${uhr(bis)}`
export const zeitraumKnapp = (von: Minuten, bis: Minuten): string => `${uhrKnapp(von)}–${uhrKnapp(bis)}`

export const uhrVon = (t: Zeitpunkt): string => uhr(ortszeit(t).minuten)

/** Dauer als Stunden:Minuten, 450 → „7:30“, −162 → „−2:42“ */
export function dauer(m: Minuten): string {
  const r = Math.round(m)
  const b = Math.abs(r)
  return `${r < 0 ? MINUS : ''}${ganz(Math.floor(b / 60))}:${String(b % 60).padStart(2, '0')}`
}

/** mit Vorzeichen: „+2:15“, „−2:42“, „0:00“ */
export const dauerPlusMinus = (m: Minuten): string => (Math.round(m) > 0 ? '+' : '') + dauer(m)

/** ausgeschrieben: „148 Std 30 Min“, „7 Std“, „45 Min“ */
export function dauerLang(m: Minuten): string {
  const r = Math.round(Math.abs(m))
  const vor = Math.round(m) < 0 ? MINUS : ''
  const h = Math.floor(r / 60)
  const min = r % 60
  if (h === 0) return `${vor}${min}${NB}Min`
  return min === 0 ? `${vor}${ganz(h)}${NB}Std` : `${vor}${ganz(h)}${NB}Std ${min}${NB}Min`
}

/** 1234567 → „1.234.567“ */
export function ganz(n: number): string {
  const r = Math.round(n)
  return (r < 0 ? MINUS : '') + String(Math.abs(r)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/** Kommazahl mit fester Stellenzahl: (1234.5, 2) → „1.234,50“ */
export function komma(n: number, stellen: number): string {
  const fest = Math.abs(n).toFixed(stellen)
  const [vor = '0', nach] = fest.split('.')
  const null_ = Number(fest) === 0
  return (n < 0 && !null_ ? MINUS : '') + ganz(Number(vor)) + (nach ? `,${nach}` : '')
}

/** 222750 → „2.227,50 €“ */
export const euro = (cent: number): string => `${komma(cent / 100, 2)}${NB}€`

/** 8 → „8 %“, 12.5 → „12,5 %“ */
export const prozent = (n: number): string => `${Number.isInteger(n) ? ganz(n) : komma(n, 1)}${NB}%`

/** Tage, auch halbe: 1 → „1 Tag“, 12.5 → „12,5 Tage“ */
export const tageText = (n: number): string => `${Number.isInteger(n) ? ganz(n) : komma(n, 1)}${NB}${n === 1 ? 'Tag' : 'Tage'}`
export const tageZahl = (n: number): string => (Number.isInteger(n) ? ganz(n) : komma(n, 1))

/** „24.12.“ */
export const datumKurz = (d: Datum): string => `${tagVon(d)}.${Number(d.slice(5, 7))}.`
/** „24.12.2026“ */
export const datumZahl = (d: Datum): string => `${datumKurz(d)}${jahrVon(d)}`
/** „Do, 24.12.“ */
export const datumMitTag = (d: Datum): string => `${WOCHENTAGE_KURZ[wochentag(d)]}, ${datumKurz(d)}`
/** „Donnerstag, 24. Dezember“ */
export const datumLang = (d: Datum): string => `${WOCHENTAGE[wochentag(d)]}, ${tagVon(d)}. ${MONATE[Number(d.slice(5, 7)) - 1]}`
export const datumLangJahr = (d: Datum): string => `${datumLang(d)} ${jahrVon(d)}`

export const monatName = (m: Monat): string => MONATE[Number(m.slice(5, 7)) - 1] ?? ''
/** „Januar 2027“ */
export const monatLang = (m: Monat): string => `${monatName(m)} ${m.slice(0, 4)}`

/** „heute“, „morgen“, „übermorgen“, „Montag“ (in den nächsten 6 Tagen), sonst „Mo, 11.1.“ */
export function tagInWorten(d: Datum, bezug: Datum): string {
  const n = tageZwischen(bezug, d)
  if (n === -1) return 'gestern'
  if (n === 0) return 'heute'
  if (n === 1) return 'morgen'
  if (n === 2) return 'übermorgen'
  if (n > 2 && n < 7) return WOCHENTAGE[wochentag(d)] ?? ''
  return datumMitTag(d)
}

/** Wie lange noch? „in 45 Minuten“, „in 2 Std 20 Min“, „in 13 Stunden“, „in 3 Tagen“ */
export function inWorten(t: Zeitpunkt, jetzt: Zeitpunkt): string {
  const min = Math.max(0, Math.ceil((t - jetzt) / 60_000))
  if (min < 1) return 'jetzt'
  if (min === 1) return `in 1${NB}Minute`
  if (min < 60) return `in ${min}${NB}Minuten`
  if (min < 6 * 60) {
    const rest = min % 60
    if (rest === 0) return min === 60 ? `in 1${NB}Stunde` : `in ${min / 60}${NB}Stunden`
    return `in ${Math.floor(min / 60)}${NB}Std ${rest}${NB}Min`
  }
  const tage = tageZwischen(heute(jetzt), heute(t))
  if (min < 24 * 60 || tage < 2) return `in ${Math.round(min / 60)}${NB}Stunden`
  return `in ${tage}${NB}Tagen`
}

/** Anfang groß */
export const gross = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

export const anzahl = (n: number, einzahl: string, mehrzahl: string): string => `${ganz(n)}${NB}${n === 1 ? einzahl : mehrzahl}`

// ---------------------------------------------------------------- Eingaben lesen

/** „15:30“, „1530“, „15.30“, „15“, „7“ → Minuten; sonst null */
export function leseUhr(text: string): Minuten | null {
  const t = text.trim().replace(/\s*uhr$/i, '')
  let h: number
  let m: number
  const mitTrenner = /^(\d{1,2})[:.,h](\d{1,2})?$/.exec(t)
  if (mitTrenner) {
    h = Number(mitTrenner[1])
    m = Number((mitTrenner[2] ?? '0').padEnd(2, '0'))
  } else if (/^\d{1,2}$/.test(t)) {
    h = Number(t)
    m = 0
  } else if (/^\d{3,4}$/.test(t)) {
    h = Number(t.slice(0, -2))
    m = Number(t.slice(-2))
  } else return null
  if (h === 24 && m === 0) return 0
  return h < 24 && m < 60 ? h * 60 + m : null
}

/** „38,5“, „38:30“, „38.5“, „1.200,50“ → Zahl; leer oder Unsinn → null */
export function leseZahl(text: string): number | null {
  let t = text.trim().replace(/[€%\s\u00a0]/g, '').replace(MINUS, '-')
  if (t === '') return null
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : null
}

/** Stunden als „38,5“ oder „38:30“, auch mit Vorzeichen → Minuten */
export function leseStunden(text: string): Minuten | null {
  const t = text.trim().replace(MINUS, '-').replace(/\s*(std|h)\.?$/i, '')
  const uhrform = /^([+-]?)(\d{1,4}):(\d{1,2})$/.exec(t)
  if (uhrform) {
    const min = Number(uhrform[3])
    if (min > 59) return null
    return (uhrform[1] === '-' ? -1 : 1) * (Number(uhrform[2]) * 60 + min)
  }
  const n = leseZahl(t.replace(/^\+/, ''))
  return n === null ? null : Math.round(n * 60)
}

/** Minuten als Eingabetext: 2310 → „38:30“, 2400 → „40“ */
export const stundenEingabe = (m: Minuten): string => (m % 60 === 0 ? String(m / 60) : dauer(m).replace(MINUS, '-').replace(/\./g, ''))
