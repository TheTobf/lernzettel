// Was passiert, wenn ein Stift einen Tag trifft – und beim Eintragen von Mustern und kopierten Wochen.
// Alle Funktionen geben einen neuen Tag zurück (oder null = Tag ist leer) und ändern nichts am alten.

import { plusTage, tageVonBis, tageZwischen, type Datum } from './datum.ts'
import type { FeiertagSuche } from './feiertage.ts'
import { kennung, type Eintrag, type Tag, type Vorlage } from './modell.ts'
import { hatZeiten } from './schicht.ts'

export type Strich = 'setzen' | 'wegnehmen'

/** Der Radierer ist kein gespeicherter Stift, sondern ein festes Werkzeug. */
export const RADIERER = 'radierer'

const leer = (datum: Datum): Tag => ({ datum, eintraege: [], geaendert: 0 })

/** null, wenn an diesem Tag nichts mehr steht */
export function aufgeraeumt(t: Tag): Tag | null {
  return t.eintraege.length === 0 && !t.notiz && !t.symbol ? null : t
}

const mit = (tag: Tag | undefined, datum: Datum, eintraege: Eintrag[]): Tag | null =>
  aufgeraeumt({ ...(tag ?? leer(datum)), eintraege })

export function ausVorlage(v: Vorlage, jobId: string): Eintrag {
  return { id: kennung(), jobId: v.jobId ?? jobId, art: v.art, vorlageId: v.id, von: v.von, bis: v.bis, pause: v.pause }
}

/** Der erste Tag eines Strichs entscheidet: Steht der Stift dort schon, nimmt der Strich ihn weg. */
export function strichRichtung(tag: Tag | undefined, v: Vorlage): Strich {
  const da = v.art === 'arbeit'
    ? tag?.eintraege.some((e) => e.art === 'arbeit' && e.vorlageId === v.id)
    : tag?.eintraege.some((e) => e.art === v.art)
  return da ? 'wegnehmen' : 'setzen'
}

/**
 * Eine Schicht ersetzt die Schicht desselben Jobs; andere Jobs bleiben stehen.
 * Urlaub, krank und frei legen sich über die Schichten des Tages – die geplanten Zeiten bleiben darunter erhalten.
 */
export function male(tag: Tag | undefined, datum: Datum, v: Vorlage, strich: Strich, jobId: string, nurJob: string | null = null): Tag | null {
  const alt = tag?.eintraege ?? []
  if (v.art === 'arbeit') {
    const job = v.jobId ?? jobId
    if (strich === 'wegnehmen') return mit(tag, datum, alt.filter((e) => !(e.art === 'arbeit' && e.vorlageId === v.id)))
    const ersetzt = alt.filter((e) => e.jobId === job)
    // Schon Gestempeltes und der Tausch-Merker gehören zum Tag und ziehen mit um.
    const ist = ersetzt.find((e) => e.ist)?.ist
    const tausch = ersetzt.find((e) => e.tausch)?.tausch
    const neu: Eintrag = { ...ausVorlage(v, job), ...(ist ? { ist } : {}), ...(tausch ? { tausch } : {}) }
    const stelle = alt.findIndex((e) => e.jobId === job)
    const rest = alt.filter((e) => e.jobId !== job)
    rest.splice(stelle < 0 ? rest.length : Math.min(stelle, rest.length), 0, neu)
    return mit(tag, datum, rest)
  }
  const betroffen = (e: Eintrag) => nurJob === null || e.jobId === nurJob
  if (strich === 'wegnehmen') {
    return mit(tag, datum, alt.flatMap((e) => {
      if (!betroffen(e) || e.art !== v.art) return [e]
      return hatZeiten(e) ? [ohneUrlaubswert({ ...e, art: 'arbeit' })] : []
    }))
  }
  if (!alt.some(betroffen)) return mit(tag, datum, [...alt, ausVorlage(v, nurJob ?? jobId)])
  const gesehen = new Set<string>()
  return mit(tag, datum, alt.flatMap((e) => {
    if (!betroffen(e)) return [e]
    // Mehrere Abwesenheiten ohne Zeiten für denselben Job wären doppelt gezählt.
    if (!hatZeiten(e)) {
      if (gesehen.has(e.jobId)) return []
      gesehen.add(e.jobId)
      return [ohneUrlaubswert({ ...e, art: v.art, vorlageId: v.id })]
    }
    gesehen.add(e.jobId)
    return [ohneUrlaubswert({ ...e, art: v.art })]
  }))
}

function ohneUrlaubswert(e: Eintrag): Eintrag {
  const { urlaubstag: _, ...rest } = e
  return rest
}

export function radiere(tag: Tag | undefined): Tag | null {
  return tag ? aufgeraeumt({ ...tag, eintraege: [] }) : null
}

// ---------------------------------------------------------------- Muster und Wochen

/** Setzt die geplanten Schichten eines Tages neu. Urlaub und krank bleiben stehen, bekommen aber die neuen Zeiten. */
function planeTag(tag: Tag | undefined, datum: Datum, neu: Eintrag[]): Tag | null {
  const alt = tag?.eintraege ?? []
  if (alt.some((e) => e.ist)) return tag ?? null // Gestempeltes nie überschreiben
  const abwesend = alt.filter((e) => e.art === 'urlaub' || e.art === 'krank')
  const jobs = new Set(neu.map((e) => e.jobId))
  const unter: Eintrag[] = []
  for (const e of neu) {
    const a = abwesend.find((x) => x.jobId === e.jobId)
    if (a && e.art === 'arbeit') unter.push({ ...e, id: a.id, art: a.art, ...(a.urlaubstag === undefined ? {} : { urlaubstag: a.urlaubstag }) })
    else if (!a) unter.push(e)
  }
  const bleibt = abwesend.filter((a) => !jobs.has(a.jobId) || !unter.some((u) => u.id === a.id))
  return mit(tag, datum, [...bleibt, ...unter])
}

export interface MusterAuftrag {
  /** eine Vorlagen-Kennung je Tag, null = frei lassen */
  felder: (string | null)[]
  /** Tag, auf den das erste Feld fällt */
  start: Datum
  von: Datum
  bis: Datum
  /** An gesetzlichen Feiertagen keine Schicht eintragen */
  feiertageAuslassen: boolean
  /** Was tun mit Tagen, an denen schon etwas steht? */
  vorhandenes: 'ersetzen' | 'behalten'
}

export interface MusterErgebnis {
  tage: Map<Datum, Tag | null>
  schichten: number
  feiertage: number
  behalten: number
}

export function wendeMusterAn(
  a: MusterAuftrag, tage: ReadonlyMap<Datum, Tag>, vorlagen: readonly Vorlage[], jobId: string, feiertag: FeiertagSuche,
): MusterErgebnis {
  const erg: MusterErgebnis = { tage: new Map(), schichten: 0, feiertage: 0, behalten: 0 }
  const n = a.felder.length
  if (n === 0 || a.bis < a.von) return erg
  const nachId = new Map(vorlagen.map((v) => [v.id, v]))
  for (const d of tageVonBis(a.von, a.bis)) {
    const feld = a.felder[((tageZwischen(a.start, d) % n) + n) % n] ?? null
    const v = feld ? nachId.get(feld) : undefined
    const alt = tage.get(d)
    const belegt = (alt?.eintraege.length ?? 0) > 0
    if (belegt && a.vorhandenes === 'behalten') {
      if (v) erg.behalten++
      continue
    }
    if (v?.art === 'arbeit' && a.feiertageAuslassen && feiertag(d)) {
      erg.feiertage++
      if (belegt) erg.tage.set(d, planeTag(alt, d, []))
      continue
    }
    if (!v && !belegt) continue
    const neu = planeTag(alt, d, v ? [ausVorlage(v, jobId)] : [])
    erg.tage.set(d, neu)
    if (v?.art === 'arbeit' && neu?.eintraege.some((e) => e.art === 'arbeit')) erg.schichten++
  }
  return erg
}

/** Überträgt die Schichten einer Woche (Mo–So) auf eine andere. Notizen, Tausch und Gestempeltes bleiben, wo sie sind. */
export function kopiereWoche(quelle: Datum, ziel: Datum, tage: ReadonlyMap<Datum, Tag>): Map<Datum, Tag | null> {
  const aus = new Map<Datum, Tag | null>()
  if (quelle === ziel) return aus
  for (let i = 0; i < 7; i++) {
    const von = tage.get(plusTage(quelle, i))?.eintraege ?? []
    const d = plusTage(ziel, i)
    const neu = von.flatMap((e): Eintrag[] => {
      const { ist: _i, tausch: _t, urlaubstag: _u, ...rest } = e
      if (e.art === 'frei' && !hatZeiten(e)) return [{ ...rest, id: kennung() }]
      if (hatZeiten(e)) return [{ ...rest, id: kennung(), art: e.art === 'frei' ? 'frei' : 'arbeit' }]
      return []
    })
    aus.set(d, planeTag(tage.get(d), d, neu))
  }
  return aus
}
