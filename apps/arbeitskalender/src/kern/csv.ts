// Stundenzettel: eine Zeile je Schicht oder freiem Tag – für CSV (Excel), Druck und PDF.

import { tageDesMonats, WOCHENTAGE_KURZ, wochentag, type Datum, type Monat } from './datum.ts'
import { datumZahl, dauer, komma, uhr } from './format.ts'
import { istVorbei, sollAm, urlaubstagWert, type Kontext } from './auswertung.ts'
import type { Job } from './modell.ts'
import { gemesseneMinuten, gemessenePause, geplanteMinuten, hatZeiten } from './schicht.ts'
import { ortszeit } from './zeit.ts'

export interface ZettelZeile {
  datum: Datum
  wochentag: string
  beginn: string
  ende: string
  pause: number | null
  minuten: number | null
  bemerkung: string
  /** liegt noch in der Zukunft oder wurde nicht gestempelt */
  herkunft: 'gestempelt' | 'plan' | 'kommt' | ''
}

export interface Stundenzettel {
  zeilen: ZettelZeile[]
  /** nur abgeschlossene Arbeitszeit */
  gearbeitet: number
  /** alles, auch noch geplante Schichten und Gutschriften */
  gesamt: number
  hatPlanzeiten: boolean
  hatKommende: boolean
}

export function stundenzettel(m: Monat, job: Job, k: Kontext): Stundenzettel {
  const z: Stundenzettel = { zeilen: [], gearbeitet: 0, gesamt: 0, hatPlanzeiten: false, hatKommende: false }
  const vorlagen = new Map(k.vorlagen.map((v) => [v.id, v]))
  for (const d of tageDesMonats(m)) {
    const basis = { datum: d, wochentag: WOCHENTAGE_KURZ[wochentag(d)] ?? '' }
    const feiertag = k.feiertag(d)
    const eintraege = (k.tage.get(d)?.eintraege ?? []).filter((e) => e.jobId === job.id)
    if (eintraege.length === 0) {
      z.zeilen.push({ ...basis, beginn: '', ende: '', pause: null, minuten: null, bemerkung: feiertag?.name ?? '', herkunft: '' })
      continue
    }
    for (const e of eintraege) {
      const name = (e.vorlageId ? vorlagen.get(e.vorlageId)?.name : undefined) ?? e.name ?? ''
      const zusatz = [feiertag?.name, e.tausch ? `Tausch: ${e.tausch}` : ''].filter(Boolean)
      if (e.art === 'arbeit') {
        const fertig = istVorbei(e, d, k.jetzt)
        if (e.ist?.bis) {
          const min = gemesseneMinuten(e.ist, k.jetzt)
          z.gearbeitet += min
          z.gesamt += min
          z.zeilen.push({
            ...basis, beginn: uhr(ortszeit(e.ist.von).minuten), ende: uhr(ortszeit(e.ist.bis).minuten),
            pause: Math.round(gemessenePause(e.ist, k.jetzt)), minuten: min, bemerkung: [name, ...zusatz].filter(Boolean).join(', '), herkunft: 'gestempelt',
          })
        } else if (hatZeiten(e)) {
          const min = geplanteMinuten(e, d)
          if (fertig) z.gearbeitet += min
          z.gesamt += min
          if (fertig) z.hatPlanzeiten = true
          else z.hatKommende = true
          z.zeilen.push({
            ...basis, beginn: uhr(e.von), ende: uhr(e.bis), pause: e.pause, minuten: min,
            bemerkung: [name, ...zusatz].filter(Boolean).join(', '), herkunft: fertig ? 'plan' : 'kommt',
          })
        }
        continue
      }
      const wert = e.art === 'urlaub' ? urlaubstagWert(e, d, job, k.feiertag) : 1
      const gut = e.art === 'frei' ? 0 : wert * (hatZeiten(e) ? geplanteMinuten(e, d) : sollAm(job, d, k.feiertag))
      z.gesamt += gut
      const text = e.art === 'urlaub' ? (wert === 0.5 ? 'Halber Tag Urlaub' : 'Urlaub') : e.art === 'krank' ? 'Krank' : 'Frei'
      z.zeilen.push({ ...basis, beginn: '', ende: '', pause: null, minuten: gut > 0 ? gut : null, bemerkung: [text, ...zusatz].join(', '), herkunft: '' })
    }
  }
  return z
}

/** Für Excel auf Deutsch: Strichpunkt, Komma als Dezimalzeichen, BOM für Umlaute. */
export function zettelAlsCsv(z: Stundenzettel, notiz: (d: Datum) => string | undefined = () => undefined): string {
  const feld = (s: string): string => {
    // Kein Text soll in Excel als Formel gelesen werden.
    const t = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
    return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
  }
  const zeilen = [['Datum', 'Tag', 'Beginn', 'Ende', 'Pause (Min)', 'Stunden', 'Stunden (Uhr)', 'Bemerkung', 'Herkunft', 'Notiz']]
  const gesehen = new Set<Datum>()
  for (const x of z.zeilen) {
    zeilen.push([
      datumZahl(x.datum), x.wochentag, x.beginn, x.ende, x.pause === null ? '' : String(x.pause),
      x.minuten === null ? '' : komma(x.minuten / 60, 2), x.minuten === null ? '' : dauer(x.minuten), x.bemerkung,
      x.herkunft === 'gestempelt' ? 'gestempelt' : x.herkunft === 'plan' ? 'laut Plan' : x.herkunft === 'kommt' ? 'geplant' : '',
      gesehen.has(x.datum) ? '' : (notiz(x.datum) ?? ''),
    ])
    gesehen.add(x.datum)
  }
  zeilen.push(['Summe', '', '', '', '', komma(z.gesamt / 60, 2), dauer(z.gesamt), '', '', ''])
  return '\ufeff' + zeilen.map((r) => r.map(feld).join(';')).join('\r\n') + '\r\n'
}
