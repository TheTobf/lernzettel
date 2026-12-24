import { useSyncExternalStore } from 'react'
import { datumKey, FAECHER } from './faecher'
import type { FrageStat } from './fragen'
import { neuerStand, type LueckenStand } from './luecken'
import type { PlanEinstellung } from './plan'
import { plusTage } from './woche'
import type { Zettel } from './zettel'
import { leseTyp } from './zettel'

export type Design = 'auto' | 'hell' | 'dunkel'

/** Eigener Stand bei einer Aufgabe (Übungsblatt oder Selbsttest) */
export type AufgabenStatus = 'gerechnet' | 'richtig' | 'falsch'
const AUFGABEN_STATUS: AufgabenStatus[] = ['gerechnet', 'richtig', 'falsch']

/** Ergebnis eines Tests (Lernzettel-ID oder „fach:<id>“ für den Abschlusstest) */
export interface TestStand {
  /** letzter Durchgang */
  richtig: number
  anzahl: number
  /** beste Quote 0…1 */
  beste: number
  datum: string
  laeufe: number
}

/** Was an einem Tag geschafft wurde (für „Heute dran“ und den Lernplan) */
export interface TagesStand {
  /** durchgearbeitete Lernzettel */
  zettel: string[]
  /** gemachte Tests (Lernzettel-ID, „fach:<id>“ oder „falsche:<id>“) */
  tests: string[]
  /** Fach-ID → geübte Lückentext-Sätze */
  luecken: Record<string, number>
}

/** Alles, was nur auf diesem Gerät gespeichert wird. Neue Felder immer optional lesen (bereinige), nie umbenennen. */
export interface Zustand {
  version: 1
  /** Lernzettel-ID → Wochen, in denen er durchgearbeitet wurde („2026-W45“) */
  gelesen: Record<string, string[]>
  /** „2026-W45|mathe/uebung-01“ → abgehakte Checklisten-Punkte (gilt nur diese Woche) */
  haken: Record<string, number[]>
  /** Fach-ID → Klausurtermin JJJJ-MM-TT */
  klausur: Record<string, string>
  /** In der App eingefügte Lernzettel */
  eigene: Zettel[]
  /** Test-Ergebnisse */
  tests: Record<string, TestStand>
  /** Statistik pro Testfrage (Schlüssel aus fragen.ts) */
  fragen: Record<string, FrageStat>
  /** „<Lernzettel-ID>#<Nr.>“ → eigener Stand bei der Aufgabe */
  aufgaben: Record<string, AufgabenStatus>
  /** Lückentext-Satz → Stand im Karteikasten */
  luecken: Record<string, LueckenStand>
  /** Fach-ID → Lernplan */
  plan: Record<string, PlanEinstellung>
  /** Fach-ID → von Hand: Klausur geschrieben (true) oder wieder offen (false) */
  geschrieben: Record<string, boolean>
  /** JJJJ-MM-TT → was an dem Tag geschafft wurde (letzte 60 Tage) */
  tage: Record<string, TagesStand>
  /** Schriftgröße der Lernzettel (1 = normal) */
  schrift: number
  design: Design
  zuletzt?: { id: string; zeit: number }
}

const KEY = 'lernzettel-v1'

export function leer(): Zustand {
  return {
    version: 1,
    gelesen: {},
    haken: {},
    klausur: {},
    eigene: [],
    tests: {},
    fragen: {},
    aufgaben: {},
    luecken: {},
    plan: {},
    geschrieben: {},
    tage: {},
    schrift: 1,
    design: 'auto',
  }
}

function istObjekt(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x)
}

function istDatum(x: unknown): x is string {
  return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)
}

function istZettel(x: unknown): x is Zettel {
  return (
    istObjekt(x) &&
    typeof x.id === 'string' &&
    typeof x.fach === 'string' &&
    typeof x.titel === 'string' &&
    typeof x.inhalt === 'string' &&
    leseTyp(String(x.typ)) !== undefined
  )
}

/** Unbekanntes JSON vorsichtig in einen gültigen Zustand übernehmen. */
export function bereinige(roh: unknown): Zustand {
  const z = leer()
  if (!istObjekt(roh)) return z
  if (istObjekt(roh.gelesen)) {
    for (const [id, wochen] of Object.entries(roh.gelesen)) {
      if (Array.isArray(wochen)) z.gelesen[id] = [...new Set(wochen.filter((w): w is string => typeof w === 'string'))].sort()
    }
  }
  if (istObjekt(roh.haken)) {
    for (const [k, liste] of Object.entries(roh.haken)) {
      if (Array.isArray(liste)) z.haken[k] = liste.filter((n): n is number => Number.isInteger(n))
    }
  }
  if (istObjekt(roh.klausur)) {
    for (const [fach, datum] of Object.entries(roh.klausur)) {
      if (typeof datum === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(datum) && FAECHER.some((f) => f.id === fach)) z.klausur[fach] = datum
    }
  }
  if (Array.isArray(roh.eigene)) {
    z.eigene = roh.eigene.filter(istZettel).map((e) => ({ ...e, typ: leseTyp(e.typ)!, lokal: true }))
  }
  if (istObjekt(roh.tests)) {
    for (const [id, t] of Object.entries(roh.tests)) {
      if (istObjekt(t) && [t.richtig, t.anzahl, t.beste, t.laeufe].every((n) => typeof n === 'number') && typeof t.datum === 'string') {
        z.tests[id] = { richtig: t.richtig as number, anzahl: t.anzahl as number, beste: t.beste as number, datum: t.datum, laeufe: t.laeufe as number }
      }
    }
  }
  if (istObjekt(roh.fragen)) {
    for (const [k, f] of Object.entries(roh.fragen)) {
      if (istObjekt(f) && typeof f.r === 'number' && typeof f.f === 'number' && typeof f.zuletzt === 'boolean') {
        z.fragen[k] = { r: f.r, f: f.f, zuletzt: f.zuletzt }
      }
    }
  }
  if (istObjekt(roh.aufgaben)) {
    for (const [k, v] of Object.entries(roh.aufgaben)) {
      if (AUFGABEN_STATUS.includes(v as AufgabenStatus)) z.aufgaben[k] = v as AufgabenStatus
    }
  }
  if (istObjekt(roh.luecken)) {
    for (const [k, l] of Object.entries(roh.luecken)) {
      if (istObjekt(l) && Number.isInteger(l.f) && (l.f as number) >= 1 && (l.f as number) <= 5 && typeof l.r === 'number' && typeof l.x === 'number' && istDatum(l.am)) {
        z.luecken[k] = { f: l.f as number, r: l.r, x: l.x, am: l.am }
      }
    }
  }
  if (istObjekt(roh.plan)) {
    for (const [fach, p] of Object.entries(roh.plan)) {
      if (!istObjekt(p) || !istDatum(p.start) || !FAECHER.some((f) => f.id === fach)) continue
      z.plan[fach] = {
        start: p.start,
        wochentage: Array.isArray(p.wochentage) ? p.wochentage.filter((t): t is number => Number.isInteger(t) && t >= 0 && t <= 6) : [],
        tage: Array.isArray(p.tage) ? p.tage.filter(istDatum) : [],
      }
    }
  }
  if (istObjekt(roh.geschrieben)) {
    for (const [fach, an] of Object.entries(roh.geschrieben)) if (typeof an === 'boolean' && FAECHER.some((f) => f.id === fach)) z.geschrieben[fach] = an
  }
  if (istObjekt(roh.tage)) {
    for (const [tag, t] of Object.entries(roh.tage)) {
      if (!istDatum(tag) || !istObjekt(t)) continue
      const texte = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : [])
      const luecken = Object.fromEntries(Object.entries(istObjekt(t.luecken) ? t.luecken : {}).filter((e): e is [string, number] => typeof e[1] === 'number'))
      z.tage[tag] = { zettel: texte(t.zettel), tests: texte(t.tests), luecken }
    }
  }
  if (typeof roh.schrift === 'number' && roh.schrift >= 0.8 && roh.schrift <= 1.6) z.schrift = roh.schrift
  if (roh.design === 'hell' || roh.design === 'dunkel' || roh.design === 'auto') z.design = roh.design
  if (istObjekt(roh.zuletzt) && typeof roh.zuletzt.id === 'string' && typeof roh.zuletzt.zeit === 'number') {
    z.zuletzt = { id: roh.zuletzt.id, zeit: roh.zuletzt.zeit }
  }
  return z
}

/** Haken älterer Wochen wegwerfen – die Checklisten fangen jede Woche neu an. */
export function aufraeumen(z: Zustand, woche: string): Zustand {
  const haken: Record<string, number[]> = {}
  for (const [k, v] of Object.entries(z.haken)) if (k.startsWith(`${woche}|`) && v.length) haken[k] = v
  return { ...z, haken }
}

function lesen(): Zustand {
  try {
    const text = localStorage.getItem(KEY)
    return text ? bereinige(JSON.parse(text)) : leer()
  } catch {
    return leer()
  }
}

let zustand: Zustand | null = null
const hoerer = new Set<() => void>()
let speicherFehler = false

function aktuell(): Zustand {
  zustand ??= lesen()
  return zustand
}

export function aendere(fn: (z: Zustand) => Zustand): void {
  zustand = fn(aktuell())
  try {
    localStorage.setItem(KEY, JSON.stringify(zustand))
    speicherFehler = false
  } catch {
    speicherFehler = true
  }
  hoerer.forEach((h) => h())
}

export function hatSpeicherFehler(): boolean {
  return speicherFehler
}

function abonniere(h: () => void): () => void {
  hoerer.add(h)
  const beiFremdAenderung = (e: StorageEvent) => {
    if (e.key === KEY) {
      zustand = lesen()
      h()
    }
  }
  window.addEventListener('storage', beiFremdAenderung)
  return () => {
    hoerer.delete(h)
    window.removeEventListener('storage', beiFremdAenderung)
  }
}

export function useZustand(): Zustand {
  return useSyncExternalStore(abonniere, aktuell, aktuell)
}

export function nurFuerTests(z: Zustand | null): void {
  zustand = z
}

// ---------- Aktionen ----------

const LEERER_TAG: TagesStand = { zettel: [], tests: [], luecken: {} }

export function tagesStand(z: Zustand, tag: string): TagesStand {
  return z.tage[tag] ?? LEERER_TAG
}

/** Tagesprotokoll fortschreiben und alles wegwerfen, was älter als 60 Tage ist */
function protokolliere(z: Zustand, fn: (t: TagesStand) => TagesStand): Zustand['tage'] {
  const heute = datumKey(new Date())
  const grenze = plusTage(heute, -60)
  return { ...Object.fromEntries(Object.entries(z.tage).filter(([tag]) => tag >= grenze)), [heute]: fn(tagesStand(z, heute)) }
}

export function istGelesen(z: Zustand, id: string, woche: string): boolean {
  return z.gelesen[id]?.includes(woche) ?? false
}

export function zuletztGelesen(z: Zustand, id: string): string | undefined {
  return z.gelesen[id]?.at(-1)
}

export function setzeGelesen(id: string, woche: string, an: boolean): void {
  aendere((z) => {
    const alt = z.gelesen[id] ?? []
    const neu = an ? [...new Set([...alt, woche])].sort() : alt.filter((w) => w !== woche)
    const gelesen = { ...z.gelesen }
    if (neu.length) gelesen[id] = neu
    else delete gelesen[id]
    const tage = protokolliere(z, (t) => ({ ...t, zettel: an ? [...new Set([...t.zettel, id])] : t.zettel.filter((x) => x !== id) }))
    return { ...z, gelesen, tage }
  })
}

export function hakenKey(woche: string, id: string): string {
  return `${woche}|${id}`
}

export function setzeHaken(id: string, woche: string, nr: number, an: boolean): void {
  aendere((z) => {
    const sauber = aufraeumen(z, woche)
    const k = hakenKey(woche, id)
    const alt = sauber.haken[k] ?? []
    const neu = an ? [...new Set([...alt, nr])].sort((a, b) => a - b) : alt.filter((n) => n !== nr)
    return { ...sauber, haken: { ...sauber.haken, [k]: neu } }
  })
}

export function setzeKlausur(fach: string, datum: string): void {
  aendere((z) => {
    const klausur = { ...z.klausur }
    if (datum) klausur[fach] = datum
    else delete klausur[fach]
    // Ein neuer Termin (z. B. eine Wiederholung) hebt „geschrieben“ wieder auf
    const geschrieben = { ...z.geschrieben }
    delete geschrieben[fach]
    return { ...z, klausur, geschrieben }
  })
}

export function setzeGeschrieben(fach: string, an: boolean): void {
  aendere((z) => ({ ...z, geschrieben: { ...z.geschrieben, [fach]: an } }))
}

/** Lernplan anlegen oder ändern; null löscht ihn. */
export function setzePlan(fach: string, plan: PlanEinstellung | null): void {
  aendere((z) => {
    const alle = { ...z.plan }
    if (plan) alle[fach] = plan
    else delete alle[fach]
    return { ...z, plan: alle }
  })
}

/** Ergebnis bei einem Lückentext-Satz merken (Karteikasten) */
export function merkeLuecke(fach: string, key: string, gewusst: boolean): void {
  const heute = datumKey(new Date())
  aendere((z) => ({
    ...z,
    luecken: { ...z.luecken, [key]: neuerStand(z.luecken[key], gewusst, heute) },
    tage: protokolliere(z, (t) => ({ ...t, luecken: { ...t.luecken, [fach]: (t.luecken[fach] ?? 0) + 1 } })),
  }))
}

export function speichereEigenen(...neue: Zettel[]): void {
  aendere((z) => {
    const ids = new Set(neue.map((n) => n.id))
    return { ...z, eigene: [...z.eigene.filter((e) => !ids.has(e.id)), ...neue.map((n) => ({ ...n, lokal: true }))] }
  })
}

export function loescheEigenen(id: string): void {
  aendere((z) => {
    const gelesen = { ...z.gelesen }
    delete gelesen[id]
    return { ...z, eigene: z.eigene.filter((e) => e.id !== id), gelesen }
  })
}

export function merkeZuletzt(id: string): void {
  aendere((z) => ({ ...z, zuletzt: { id, zeit: Date.now() } }))
}

export function setzeSchrift(schrift: number): void {
  aendere((z) => ({ ...z, schrift: Math.min(1.6, Math.max(0.8, Math.round(schrift * 100) / 100)) }))
}

export function setzeDesign(design: Design): void {
  aendere((z) => ({ ...z, design }))
}

export function beantworte(key: string, richtig: boolean): void {
  aendere((z) => {
    const alt = z.fragen[key] ?? { r: 0, f: 0, zuletzt: false }
    return { ...z, fragen: { ...z.fragen, [key]: { r: alt.r + (richtig ? 1 : 0), f: alt.f + (richtig ? 0 : 1), zuletzt: richtig } } }
  })
}

export function aufgabenKey(zettelId: string, nr: number): string {
  return `${zettelId}#${nr}`
}

/** Stand einer Aufgabe setzen; null löscht ihn. */
export function setzeAufgabe(zettelId: string, nr: number, status: AufgabenStatus | null): void {
  aendere((z) => {
    const aufgaben = { ...z.aufgaben }
    const k = aufgabenKey(zettelId, nr)
    if (status) aufgaben[k] = status
    else delete aufgaben[k]
    return { ...z, aufgaben }
  })
}

/** Wie viele Aufgaben eines Lernzettels/Blatts gerechnet (bzw. schon verglichen) sind */
export function aufgabenStand(z: Zustand, zettelId: string, anzahl: number): { gerechnet: number; verglichen: number; richtig: number } {
  let gerechnet = 0
  let verglichen = 0
  let richtig = 0
  for (let i = 0; i < anzahl; i++) {
    const st = z.aufgaben[aufgabenKey(zettelId, i)]
    if (st) gerechnet++
    if (st === 'richtig' || st === 'falsch') verglichen++
    if (st === 'richtig') richtig++
  }
  return { gerechnet, verglichen, richtig }
}

export function speichereTest(id: string, richtig: number, anzahl: number, datum: string): void {
  aendere((z) => {
    const alt = z.tests[id]
    const quote = anzahl ? richtig / anzahl : 0
    const stand: TestStand = { richtig, anzahl, beste: Math.max(alt?.beste ?? 0, quote), datum, laeufe: (alt?.laeufe ?? 0) + 1 }
    const tage = protokolliere(z, (t) => ({ ...t, tests: [...new Set([...t.tests, id])] }))
    // Die Runde „falsche Fragen“ ist eine Wiederholung und hat kein eigenes bestes Ergebnis
    return id.startsWith('falsche:') ? { ...z, tage } : { ...z, tage, tests: { ...z.tests, [id]: stand } }
  })
}

// ---------- Sicherung ----------

export function sicherungAlsText(z: Zustand): string {
  return JSON.stringify({ app: 'lernzettel', erstellt: new Date().toISOString(), ...z }, null, 2)
}

/** Sicherung mit dem aktuellen Stand zusammenführen (nichts geht verloren). */
export function fuehreZusammen(z: Zustand, sicherung: Zustand): Zustand {
  const gelesen = { ...z.gelesen }
  for (const [id, wochen] of Object.entries(sicherung.gelesen)) {
    gelesen[id] = [...new Set([...(gelesen[id] ?? []), ...wochen])].sort()
  }
  const eigene = [...z.eigene]
  for (const e of sicherung.eigene) if (!eigene.some((x) => x.id === e.id)) eigene.push(e)
  const tests = { ...sicherung.tests }
  for (const [id, t] of Object.entries(z.tests)) {
    const s = tests[id]
    tests[id] = s ? { ...(t.datum >= s.datum ? t : s), beste: Math.max(t.beste, s.beste), laeufe: Math.max(t.laeufe, s.laeufe) } : t
  }
  const luecken = { ...sicherung.luecken }
  for (const [k, l] of Object.entries(z.luecken)) if (!luecken[k] || l.am >= luecken[k].am) luecken[k] = l
  const tage = { ...sicherung.tage }
  for (const [tag, t] of Object.entries(z.tage)) {
    const s = tage[tag] ?? LEERER_TAG
    tage[tag] = { zettel: [...new Set([...s.zettel, ...t.zettel])], tests: [...new Set([...s.tests, ...t.tests])], luecken: { ...s.luecken, ...t.luecken } }
  }
  return {
    ...z,
    gelesen,
    eigene,
    klausur: { ...z.klausur, ...sicherung.klausur },
    tests,
    fragen: { ...sicherung.fragen, ...z.fragen },
    aufgaben: { ...sicherung.aufgaben, ...z.aufgaben },
    luecken,
    plan: { ...sicherung.plan, ...z.plan },
    geschrieben: { ...sicherung.geschrieben, ...z.geschrieben },
    tage,
  }
}

export function ladeSicherung(text: string): { eigene: number; gelesen: number } {
  let roh: unknown
  try {
    roh = JSON.parse(text)
  } catch {
    throw new Error('Die Datei ist keine gültige Sicherung.')
  }
  if (!istObjekt(roh) || roh.app !== 'lernzettel') throw new Error('Das ist keine Lernzettel-Sicherung.')
  const s = bereinige(roh)
  aendere((z) => fuehreZusammen(z, s))
  return { eigene: s.eigene.length, gelesen: Object.keys(s.gelesen).length }
}

// ---------- Leseposition ----------
// Eigener Schlüssel: Sie ändert sich beim Scrollen ständig und soll nicht jedes Mal den ganzen Zustand neu schreiben.

const POSITION_KEY = 'lernzettel-position-v1'

export interface Leseposition {
  /** Sprungmarke der Überschrift, bei der man war */
  h: string
  /** Text der Überschrift */
  text: string
  /** Anteil des Lernzettels, 0 … 1 */
  p: number
  zeit: number
}

function lesePositionen(): Record<string, Leseposition> {
  try {
    const roh: unknown = JSON.parse(localStorage.getItem(POSITION_KEY) ?? '{}')
    if (!istObjekt(roh)) return {}
    const gut = (x: unknown): x is Leseposition => istObjekt(x) && typeof x.h === 'string' && typeof x.text === 'string' && typeof x.p === 'number' && typeof x.zeit === 'number'
    return Object.fromEntries(Object.entries(roh).filter((e): e is [string, Leseposition] => gut(e[1])))
  } catch {
    return {}
  }
}

export function leseposition(id: string): Leseposition | undefined {
  return lesePositionen()[id]
}

/** Position merken (die letzten 40 Lernzettel); null = vergessen, z. B. wenn der Zettel zu Ende gelesen ist */
export function merkePosition(id: string, pos: Leseposition | null): void {
  const alle = lesePositionen()
  if (pos) alle[id] = pos
  else delete alle[id]
  const neueste = Object.entries(alle).sort((a, b) => b[1].zeit - a[1].zeit)
  try {
    localStorage.setItem(POSITION_KEY, JSON.stringify(Object.fromEntries(neueste.slice(0, 40))))
  } catch {
    // Speicher voll: Die Leseposition ist verzichtbar
  }
}
