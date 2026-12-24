// Der Zustand der App liegt im Arbeitsspeicher und wird bei jeder Änderung sofort in die IndexedDB geschrieben.
// So reagiert das Monatsblatt ohne Verzögerung, und nach dem Schließen ist trotzdem alles da.

import { useSyncExternalStore } from 'react'
import { feiertagSuche, type FeiertagSuche } from '../kern/feiertage.ts'
import type { Datum } from '../kern/datum.ts'
import { kennung, neuerJob, type Einstellungen, type FremderPlan, type Job, type Muster, type Tag, type Vorlage } from '../kern/modell.ts'
import { leseEinstellungen, leseJob, leseMuster, lesePlanEintrag, leseTag, leseVorlage, standardEinstellungen, type Bestand } from '../kern/sicherung.ts'
import { db } from './db.ts'

export interface Zustand {
  geladen: boolean
  /** Speichern geht nicht (z. B. privates Fenster, Speicher voll) */
  fehler: string | null
  einstellungen: Einstellungen
  jobs: Job[]
  vorlagen: Vorlage[]
  tage: ReadonlyMap<Datum, Tag>
  plaene: FremderPlan[]
  muster: Muster[]
  feiertag: FeiertagSuche
  meldung: { nr: number; text: string; rueckgaengig: boolean; schlecht?: boolean } | null
}

const s0 = standardEinstellungen()
let zustand: Zustand = {
  geladen: false, fehler: null, einstellungen: s0, jobs: [], vorlagen: [], tage: new Map(), plaene: [], muster: [],
  feiertag: feiertagSuche(s0.land, s0.regional), meldung: null,
}
const hoerer = new Set<() => void>()

export const jetztZustand = (): Zustand => zustand
export function useZustand(): Zustand {
  return useSyncExternalStore((f) => {
    hoerer.add(f)
    return () => hoerer.delete(f)
  }, jetztZustand)
}

function setze(teil: Partial<Zustand>): void {
  zustand = { ...zustand, ...teil }
  if (teil.einstellungen) zustand.feiertag = feiertagSuche(teil.einstellungen.land, teil.einstellungen.regional)
  for (const f of hoerer) f()
}

// ---------------------------------------------------------------- schreiben

const kanal = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('arbeitskalender')
kanal?.addEventListener('message', () => void lade())

let schlange: Promise<unknown> = Promise.resolve()
function schreibe(tu: () => Promise<unknown>): void {
  schlange = schlange.then(tu).then(
    () => {
      kanal?.postMessage('neu')
      if (zustand.fehler) setze({ fehler: null })
    },
    (e: unknown) => {
      console.error('Speichern fehlgeschlagen', e)
      setze({ fehler: 'Deine letzte Änderung konnte nicht gespeichert werden. Ist der Speicher voll oder ein privates Fenster offen?' })
    },
  )
}
/** wartet, bis alles auf dem Gerät liegt (für Sicherung und Neuladen) */
export const allesGespeichert = (): Promise<unknown> => schlange

export async function lade(): Promise<void> {
  try {
    const [jobs, vorlagen, tage, plaene, muster, werte] = await Promise.all([
      db.jobs.toArray(), db.vorlagen.toArray(), db.tage.toArray(), db.plaene.toArray(), db.muster.toArray(), db.werte.get('einstellungen'),
    ])
    const da = <T,>(x: T | null): x is T => x !== null
    setze({
      geladen: true,
      einstellungen: leseEinstellungen(werte?.wert),
      jobs: jobs.map(leseJob).filter(da).sort((a, b) => a.reihe - b.reihe),
      vorlagen: vorlagen.map(leseVorlage).filter(da).sort((a, b) => a.reihe - b.reihe),
      tage: new Map(tage.map(leseTag).filter(da).map((t) => [t.datum, t])),
      plaene: plaene.map(lesePlanEintrag).filter(da),
      muster: muster.map(leseMuster).filter(da),
    })
    // Neue Kennung für geteilte Pläne nur einmal vergeben
    if (!werte) schreibe(() => db.werte.put({ name: 'einstellungen', wert: zustand.einstellungen }))
  } catch (e) {
    console.error('Laden fehlgeschlagen', e)
    setze({ geladen: true, fehler: 'Dieser Browser lässt kein Speichern zu (vielleicht ein privates Fenster). Du kannst dich umsehen, aber nichts bleibt erhalten.' })
  }
}

// ---------------------------------------------------------------- Meldung und Rückgängig

type Vorher = Map<Datum, Tag | null>
const stapel: { text: string; vorher: Vorher }[] = []
let meldungNr = 0

export function melde(text: string, o: { rueckgaengig?: boolean; schlecht?: boolean } = {}): void {
  setze({ meldung: { nr: ++meldungNr, text, rueckgaengig: o.rueckgaengig ?? false, ...(o.schlecht ? { schlecht: true } : {}) } })
}
export const meldungWeg = (): void => {
  if (zustand.meldung) setze({ meldung: null })
}
export const kannZurueck = (): boolean => stapel.length > 0

function schreibeTage(neu: ReadonlyMap<Datum, Tag | null>): Vorher {
  const vorher: Vorher = new Map()
  const tage = new Map(zustand.tage)
  const zeit = Date.now()
  const legen: Tag[] = []
  const weg: Datum[] = []
  for (const [d, t] of neu) {
    vorher.set(d, tage.get(d) ?? null)
    if (t) {
      const g = { ...t, geaendert: zeit }
      tage.set(d, g)
      legen.push(g)
    } else if (tage.delete(d)) weg.push(d)
  }
  setze({ tage })
  schreibe(() => db.transaction('rw', db.tage, async () => {
    if (legen.length) await db.tage.bulkPut(legen)
    if (weg.length) await db.tage.bulkDelete(weg)
  }))
  return vorher
}

/** Ändert Tage. Mit Text gibt es eine Meldung und „Rückgängig“. `anhaengen` fasst einen Mal-Strich zusammen. */
export function aendereTage(neu: ReadonlyMap<Datum, Tag | null>, text: string, o: { still?: boolean; anhaengen?: boolean } = {}): void {
  if (neu.size === 0) return
  const vorher = schreibeTage(neu)
  const letzter = stapel[stapel.length - 1]
  if (o.anhaengen && letzter) {
    for (const [d, t] of vorher) if (!letzter.vorher.has(d)) letzter.vorher.set(d, t)
    letzter.text = text
  } else {
    stapel.push({ text, vorher })
    if (stapel.length > 50) stapel.shift()
  }
  if (!o.still) melde(text, { rueckgaengig: true })
  else if (zustand.meldung?.rueckgaengig) meldungWeg() // „Rückgängig“ soll sich nie auf etwas anderes beziehen, als da steht
}

export const aendereTag = (d: Datum, t: Tag | null, text = '', o: { still?: boolean } = {}): void =>
  aendereTage(new Map([[d, t]]), text, { still: text === '' || (o.still ?? false) })

export function rueckgaengig(): void {
  const letzter = stapel.pop()
  if (!letzter) return
  schreibeTage(letzter.vorher)
  melde('Rückgängig gemacht')
}

// ---------------------------------------------------------------- übrige Daten

export function aendereEinstellungen(teil: Partial<Einstellungen>): void {
  const einstellungen = { ...zustand.einstellungen, ...teil }
  setze({ einstellungen })
  schreibe(() => db.werte.put({ name: 'einstellungen', wert: einstellungen }))
}

const nachReihe = <T extends { reihe: number }>(x: T[]): T[] => [...x].sort((a, b) => a.reihe - b.reihe)
const ersetze = <T extends { id: string }>(liste: T[], x: T): T[] =>
  liste.some((y) => y.id === x.id) ? liste.map((y) => (y.id === x.id ? x : y)) : [...liste, x]

export function speichereJob(j: Job): void {
  setze({ jobs: nachReihe(ersetze(zustand.jobs, j)) })
  schreibe(() => db.jobs.put(j))
}
export function loescheJob(id: string): void {
  setze({ jobs: zustand.jobs.filter((j) => j.id !== id), vorlagen: zustand.vorlagen.filter((v) => v.jobId !== id) })
  schreibe(() => db.transaction('rw', db.jobs, db.vorlagen, async () => {
    await db.jobs.delete(id)
    await db.vorlagen.filter((v) => v.jobId === id).delete()
  }))
}
export function speichereVorlagen(neu: Vorlage[]): void {
  let vorlagen = zustand.vorlagen
  for (const v of neu) vorlagen = ersetze(vorlagen, v)
  setze({ vorlagen: nachReihe(vorlagen) })
  schreibe(() => db.vorlagen.bulkPut(neu))
}
export function loescheVorlage(id: string): void {
  setze({ vorlagen: zustand.vorlagen.filter((v) => v.id !== id) })
  schreibe(() => db.vorlagen.delete(id))
}
export function speicherePlan(p: FremderPlan): void {
  setze({ plaene: ersetze(zustand.plaene, p) })
  schreibe(() => db.plaene.put(p))
}
export function loeschePlan(id: string): void {
  setze({ plaene: zustand.plaene.filter((p) => p.id !== id) })
  schreibe(() => db.plaene.delete(id))
}
export function speichereMuster(m: Muster): void {
  setze({ muster: ersetze(zustand.muster, m) })
  schreibe(() => db.muster.put(m))
}

// ---------------------------------------------------------------- alles auf einmal

export function bestand(): Bestand {
  return {
    einstellungen: zustand.einstellungen, jobs: zustand.jobs, vorlagen: zustand.vorlagen,
    tage: [...zustand.tage.values()].sort((a, b) => (a.datum < b.datum ? -1 : 1)), plaene: zustand.plaene, muster: zustand.muster,
  }
}

/** Ersetzt den ganzen Bestand (Sicherung laden oder alles löschen). Klappt ganz oder gar nicht. */
export async function ersetzeAlles(b: Bestand | null): Promise<void> {
  await allesGespeichert()
  await db.transaction('rw', [db.jobs, db.vorlagen, db.tage, db.plaene, db.muster, db.werte], async () => {
    await Promise.all([db.jobs.clear(), db.vorlagen.clear(), db.tage.clear(), db.plaene.clear(), db.muster.clear(), db.werte.clear()])
    if (!b) return
    await db.jobs.bulkPut(b.jobs)
    await db.vorlagen.bulkPut(b.vorlagen)
    await db.tage.bulkPut(b.tage)
    await db.plaene.bulkPut(b.plaene)
    await db.muster.bulkPut(b.muster)
    await db.werte.put({ name: 'einstellungen', wert: b.einstellungen })
  })
  stapel.length = 0
  kanal?.postMessage('neu')
  await lade()
}

/** Beim ersten Start: ein Job und passende Schichten. */
export function richteEin(e: Partial<Einstellungen>, vorlagen: Omit<Vorlage, 'id' | 'jobId' | 'reihe'>[], job: Partial<Job> = {}): Job {
  const j = { ...neuerJob(kennung(), 'Mein Job'), ...job }
  speichereJob(j)
  speichereVorlagen(vorlagen.map((v, reihe) => ({ ...v, id: kennung(), jobId: v.art === 'arbeit' ? j.id : null, reihe })))
  aendereEinstellungen({ ...e, eingerichtet: true })
  // Der Browser soll die Daten nicht von sich aus wegräumen.
  void navigator.storage?.persist?.().catch(() => false)
  return j
}
