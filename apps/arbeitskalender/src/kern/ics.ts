// Kalenderdatei (.ics, RFC 5545) für den Handy-Kalender: feste deutsche Ortszeit, Erinnerung vor der Schicht.

import { plusTage, tageZwischen, type Datum } from './datum.ts'
import { zeitraum } from './format.ts'
import type { Einstellungen, FremderPlan, Tag, Vorlage } from './modell.ts'
import { hatZeiten } from './schicht.ts'
import { schichtSpanne, zeitpunkt, MINUTE, type Minuten } from './zeit.ts'

export interface Termin {
  uid: string
  titel: string
  beschreibung?: string
  /** letzte Änderung – neuere Fassungen ersetzen ältere */
  geaendert: number
  zeit: { art: 'schicht'; datum: Datum; von: Minuten; bis: Minuten } | { art: 'ganztags'; von: Datum; bis: Datum }
}

const ZEITZONE = [
  'BEGIN:VTIMEZONE', 'TZID:Europe/Berlin',
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
  'END:VTIMEZONE',
]

const maskiert = (s: string): string => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Zeilen dürfen höchstens 75 Bytes lang sein; Umlaute zählen doppelt und dürfen nicht zerschnitten werden. */
function falte(zeile: string): string {
  const enc = new TextEncoder()
  let aus = ''
  let laenge = 0
  for (const z of zeile) {
    const n = enc.encode(z).length
    if (laenge + n > 74) {
      aus += '\r\n '
      laenge = 1
    }
    aus += z
    laenge += n
  }
  return aus
}

const zwei = (n: number): string => String(n).padStart(2, '0')
const tagText = (d: Datum): string => d.replace(/-/g, '')
const lokal = (d: Datum, m: Minuten): string => `${tagText(d)}T${zwei(Math.floor(m / 60))}${zwei(m % 60)}00`
const utc = (t: number): string => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')

/** Minuten vor Schichtbeginn, zu denen erinnert wird. „Vorabend“ = 20:00 Uhr am Tag davor. */
export function erinnerungMinuten(art: Einstellungen['erinnerung'], d: Datum, von: Minuten): Minuten | null {
  if (art === 'keine') return null
  if (art === 'vorabend') return Math.round((zeitpunkt(d, von) - zeitpunkt(plusTage(d, -1), 20 * 60)) / MINUTE)
  return Number(art)
}

export function icsDatei(termine: Termin[], o: { name: string; erinnerung: Einstellungen['erinnerung']; jetzt: number }): string {
  const z: string[] = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Arbeitskalender//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${maskiert(o.name)}`, 'X-WR-TIMEZONE:Europe/Berlin', ...ZEITZONE,
  ]
  for (const t of termine) {
    z.push('BEGIN:VEVENT', `UID:${t.uid}@arbeitskalender`, `DTSTAMP:${utc(o.jetzt)}`, `SEQUENCE:${Math.max(0, Math.floor((t.geaendert - Date.UTC(2026, 0, 1)) / 60_000))}`)
    if (t.zeit.art === 'schicht') {
      const { datum, von, bis } = t.zeit
      const ende = bis <= von ? plusTage(datum, 1) : datum
      z.push(`DTSTART;TZID=Europe/Berlin:${lokal(datum, von)}`, `DTEND;TZID=Europe/Berlin:${lokal(ende, bis)}`)
    } else {
      z.push(`DTSTART;VALUE=DATE:${tagText(t.zeit.von)}`, `DTEND;VALUE=DATE:${tagText(plusTage(t.zeit.bis, 1))}`, 'TRANSP:TRANSPARENT')
    }
    z.push(`SUMMARY:${maskiert(t.titel)}`)
    if (t.beschreibung) z.push(`DESCRIPTION:${maskiert(t.beschreibung)}`)
    if (t.zeit.art === 'schicht') {
      const vorher = erinnerungMinuten(o.erinnerung, t.zeit.datum, t.zeit.von)
      if (vorher !== null) z.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${maskiert(t.titel)}`, `TRIGGER:-PT${vorher}M`, 'END:VALARM')
    }
    z.push('END:VEVENT')
  }
  z.push('END:VCALENDAR')
  return z.map(falte).join('\r\n') + '\r\n'
}

export interface TerminAuswahl {
  von: Datum
  bis: Datum
  mitUrlaub: boolean
  mitNotizen: boolean
  /** Job-Namen dazuschreiben, wenn es mehrere gibt */
  jobNamen: Map<string, string> | null
}

export function eigeneTermine(tage: ReadonlyMap<Datum, Tag>, vorlagen: readonly Vorlage[], a: TerminAuswahl): Termin[] {
  const nachId = new Map(vorlagen.map((v) => [v.id, v]))
  const aus: Termin[] = []
  const sortiert = [...tage.values()].filter((t) => t.datum >= a.von && t.datum <= a.bis).sort((x, y) => (x.datum < y.datum ? -1 : 1))
  let urlaub: { von: Datum; bis: Datum; geaendert: number } | null = null
  const urlaubFertig = () => {
    if (urlaub) aus.push({ uid: `urlaub-${tagText(urlaub.von)}`, titel: 'Urlaub', geaendert: urlaub.geaendert, zeit: { art: 'ganztags', von: urlaub.von, bis: urlaub.bis } })
    urlaub = null
  }
  for (const t of sortiert) {
    if (a.mitUrlaub && t.eintraege.some((e) => e.art === 'urlaub')) {
      const offen = urlaub as { von: Datum; bis: Datum; geaendert: number } | null
      if (offen && tageZwischen(offen.bis, t.datum) === 1) urlaub = { ...offen, bis: t.datum, geaendert: Math.max(offen.geaendert, t.geaendert) }
      else {
        urlaubFertig()
        urlaub = { von: t.datum, bis: t.datum, geaendert: t.geaendert }
      }
    }
    for (const e of t.eintraege) {
      if (e.art !== 'arbeit' || !hatZeiten(e)) continue
      const v = e.vorlageId ? nachId.get(e.vorlageId) : undefined
      const name = v?.name ?? e.name ?? 'Arbeit'
      const job = a.jobNamen?.get(e.jobId)
      const zeilen = [
        e.pause > 0 ? `Pause: ${e.pause} Min` : '',
        e.tausch ? `Getauscht mit ${e.tausch}` : '',
        a.mitNotizen && t.notiz ? t.notiz : '',
      ].filter(Boolean)
      aus.push({
        uid: e.id,
        titel: job && job !== name ? `${name} (${job})` : name,
        ...(zeilen.length ? { beschreibung: zeilen.join('\n') } : {}),
        geaendert: t.geaendert,
        zeit: { art: 'schicht', datum: t.datum, von: e.von, bis: e.bis },
      })
    }
  }
  urlaubFertig()
  return aus
}

/** Termine aus einem geteilten Plan – für alle, die ihn in ihren eigenen Handy-Kalender übernehmen wollen. */
export function fremdeTermine(p: FremderPlan, ab: Datum): Termin[] {
  const wer = p.name ? `${p.name}: ` : ''
  return p.tage.flatMap((t, i): Termin[] => {
    const datum = plusTage(p.start, i)
    if (t.art !== 'arbeit' || datum < ab) return []
    return t.schichten.map((s, n) => ({
      uid: `${p.id}-${tagText(datum)}-${n}`,
      titel: `${wer}${s.name}`,
      beschreibung: `${zeitraum(s.von, s.bis)} Uhr`,
      geaendert: zeitpunkt(p.stand, 12 * 60),
      zeit: { art: 'schicht', datum, von: s.von, bis: s.bis },
    }))
  })
}

/** Für Tests und Anzeige: Beginn und Ende eines Termins als echte Zeitpunkte. */
export function terminSpanne(t: Termin): [number, number] {
  if (t.zeit.art === 'schicht') return schichtSpanne(t.zeit.datum, t.zeit.von, t.zeit.bis)
  return [zeitpunkt(t.zeit.von, 0), zeitpunkt(plusTage(t.zeit.bis, 1), 0)]
}
