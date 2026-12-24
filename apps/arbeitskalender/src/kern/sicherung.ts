// Sicherung als Datei: schreiben, prüfen, lesen. Beim Lesen wird jedes Feld geprüft – eine beschädigte
// oder veränderte Datei darf die App nie durcheinanderbringen.

import { istDatum, type Datum } from './datum.ts'
import { istLand } from './feiertage.ts'
import {
  FARBWELTEN, kennung, neuerJob, OHNE_ZUSCHLAG, STIFTFARBEN, SYMBOLE,
  type Art, type Einstellungen, type Eintrag, type FremderPlan, type GeteilterTag, type Job, type Messung, type Muster, type Tag, type Vorlage,
} from './modell.ts'

export interface Bestand {
  einstellungen: Einstellungen
  jobs: Job[]
  vorlagen: Vorlage[]
  tage: Tag[]
  plaene: FremderPlan[]
  muster: Muster[]
}

export const SICHERUNG_VERSION = 1

export function schreibeSicherung(b: Bestand, jetzt: number): string {
  return JSON.stringify({ app: 'arbeitskalender', version: SICHERUNG_VERSION, erstellt: new Date(jetzt).toISOString(), ...b }, null, 1)
}

export type Gelesen =
  | { ok: true; bestand: Bestand; erstellt: number | null; uebersprungen: number }
  | { ok: false; grund: 'keinJson' | 'fremd' | 'zuneu' | 'leer' }

type Roh = Record<string, unknown>
const objekt = (x: unknown): Roh | null => (typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Roh) : null)
const liste = (x: unknown): unknown[] => (Array.isArray(x) ? x : [])
const text = (x: unknown, max: number, sonst = ''): string => (typeof x === 'string' ? x.slice(0, max) : sonst)
const zahl = (x: unknown, von: number, bis: number): number | null => (typeof x === 'number' && Number.isFinite(x) && x >= von && x <= bis ? x : null)
const minuten = (x: unknown): number | null => zahl(x, 0, 1439)
const ja = (x: unknown, sonst: boolean): boolean => (typeof x === 'boolean' ? x : sonst)
const aus = <T extends string>(x: unknown, erlaubt: readonly T[], sonst: T): T => (erlaubt.includes(x as T) ? (x as T) : sonst)
const id = (x: unknown): string | null => (typeof x === 'string' && x.length > 0 && x.length <= 80 ? x : null)
const ZEIT_MAX = 4_102_444_800_000 // 1.1.2100

const ARTEN: readonly Art[] = ['arbeit', 'urlaub', 'krank', 'frei']

export function leseJob(x: unknown, reihe: number): Job | null {
  const r = objekt(x)
  const kennzeichen = id(r?.id)
  if (!r || !kennzeichen) return null
  const j = neuerJob(kennzeichen, text(r.name, 60, 'Mein Job') || 'Mein Job', zahl(r.reihe, 0, 1e6) ?? reihe)
  const lohn = objekt(r.lohn)
  const cent = zahl(lohn?.cent, 0, 10_000_000)
  if (lohn && cent !== null) j.lohn = { art: aus(lohn.art, ['stunde', 'monat'], 'stunde'), cent: Math.round(cent) }
  const soll = objekt(r.soll)
  const min = zahl(soll?.minuten, 1, 60 * 744)
  if (soll && min !== null) j.soll = { art: aus(soll.art, ['woche', 'monat'], 'woche'), minuten: min }
  const tage = [...new Set(liste(r.solltage).filter((t): t is number => zahl(t, 0, 6) !== null && Number.isInteger(t)))].sort((a, b) => a - b)
  if (tage.length > 0) j.solltage = tage
  j.feiertagFrei = ja(r.feiertagFrei, true)
  j.bezahltFrei = ja(r.bezahltFrei, true)
  j.urlaubstage = zahl(r.urlaubstage, 0, 366)
  for (const [jahr, wert] of Object.entries(objekt(r.resturlaub) ?? {})) {
    const w = zahl(wert, -366, 366)
    if (/^\d{4}$/.test(jahr) && w !== null) j.resturlaub[jahr] = w
  }
  const z = objekt(r.zuschlaege) ?? {}
  j.zuschlaege = {
    nacht: zahl(z.nacht, 0, 1000), nachtVon: minuten(z.nachtVon) ?? OHNE_ZUSCHLAG.nachtVon, nachtBis: minuten(z.nachtBis) ?? OHNE_ZUSCHLAG.nachtBis,
    sonntag: zahl(z.sonntag, 0, 1000), feiertag: zahl(z.feiertag, 0, 1000),
  }
  j.minijob = ja(r.minijob, false)
  const konto = objekt(r.konto) ?? {}
  j.konto = { ab: istDatum(konto.ab) ? konto.ab : null, start: zahl(konto.start, -600_000, 600_000) ?? 0 }
  if (r.archiv === true) j.archiv = true
  return j
}

export function leseVorlage(x: unknown, reihe: number): Vorlage | null {
  const r = objekt(x)
  const kennzeichen = id(r?.id)
  if (!r || !kennzeichen) return null
  const art = aus(r.art, ARTEN, 'arbeit')
  const von = minuten(r.von)
  const bis = minuten(r.bis)
  if (art === 'arbeit' && (von === null || bis === null)) return null
  return {
    id: kennzeichen, jobId: id(r.jobId), art, name: text(r.name, 60, 'Schicht') || 'Schicht', kuerzel: Array.from(text(r.kuerzel, 12)).slice(0, 3).join('') || '?',
    farbe: aus(r.farbe, STIFTFARBEN, 'himmel'), von, bis, pause: zahl(r.pause, 0, 1440) ?? 0, reihe: zahl(r.reihe, 0, 1e6) ?? reihe,
    ...(r.archiv === true ? { archiv: true } : {}),
  }
}

function leseMessung(x: unknown): Messung | null {
  const r = objekt(x)
  const von = zahl(r?.von, 0, ZEIT_MAX)
  if (!r || von === null) return null
  const m: Messung = { von, bis: zahl(r.bis, von, ZEIT_MAX), pausen: [] }
  for (const p of liste(r.pausen)) {
    const pr = objekt(p)
    const pVon = zahl(pr?.von, 0, ZEIT_MAX)
    if (pr && pVon !== null) m.pausen.push({ von: pVon, bis: zahl(pr.bis, pVon, ZEIT_MAX) })
  }
  const hand = zahl(r.pauseVonHand, 0, 1440)
  if (hand !== null) m.pauseVonHand = hand
  return m
}

export function leseEintrag(x: unknown): Eintrag | null {
  const r = objekt(x)
  const jobId = id(r?.jobId)
  if (!r || !jobId) return null
  const art = aus(r.art, ARTEN, 'arbeit')
  const von = minuten(r.von)
  const bis = minuten(r.bis)
  const ist = leseMessung(r.ist)
  if (art === 'arbeit' && (von === null || bis === null) && !ist) return null
  const e: Eintrag = {
    id: id(r.id) ?? kennung(), jobId, art, vorlageId: id(r.vorlageId),
    von: von !== null && bis !== null ? von : null, bis: von !== null && bis !== null ? bis : null, pause: zahl(r.pause, 0, 1440) ?? 0,
  }
  if (typeof r.name === 'string' && r.name) e.name = r.name.slice(0, 60)
  if (ist) e.ist = ist
  if (typeof r.tausch === 'string' && r.tausch) e.tausch = r.tausch.slice(0, 80)
  if (r.urlaubstag === 0 || r.urlaubstag === 0.5 || r.urlaubstag === 1) e.urlaubstag = r.urlaubstag
  return e
}

export function leseTag(x: unknown): Tag | null {
  const r = objekt(x)
  if (!r || !istDatum(r.datum)) return null
  const t: Tag = {
    datum: r.datum,
    eintraege: liste(r.eintraege).slice(0, 20).map(leseEintrag).filter((e): e is Eintrag => e !== null),
    geaendert: zahl(r.geaendert, 0, ZEIT_MAX) ?? 0,
  }
  if (typeof r.notiz === 'string' && r.notiz) t.notiz = r.notiz.slice(0, 2000)
  if (SYMBOLE.includes(r.symbol as (typeof SYMBOLE)[number])) t.symbol = r.symbol as (typeof SYMBOLE)[number]
  return t.eintraege.length > 0 || t.notiz || t.symbol ? t : null
}

export function lesePlanEintrag(x: unknown): FremderPlan | null {
  const r = objekt(x)
  const kennzeichen = id(r?.id)
  if (!r || !kennzeichen || !istLand(r.land) || !istDatum(r.stand) || !istDatum(r.start)) return null
  const tage = liste(r.tage).slice(0, 800).map((t): GeteilterTag => {
    const tr = objekt(t)
    if (tr?.art === 'frei' || tr?.art === 'urlaub') return { art: tr.art }
    const schichten = liste(tr?.schichten).slice(0, 8).flatMap((s) => {
      const sr = objekt(s)
      const von = minuten(sr?.von)
      const bis = minuten(sr?.bis)
      return sr && von !== null && bis !== null
        ? [{ name: text(sr.name, 60, 'Arbeit'), kuerzel: Array.from(text(sr.kuerzel, 12, 'A')).slice(0, 3).join(''), farbe: aus(sr.farbe, STIFTFARBEN, 'himmel'), von, bis }]
        : []
    })
    return tr?.art === 'arbeit' && schichten.length > 0 ? { art: 'arbeit', schichten } : { art: 'leer' }
  })
  return { id: kennzeichen, name: text(r.name, 40), land: r.land, stand: r.stand, start: r.start, tage, gespeichert: zahl(r.gespeichert, 0, ZEIT_MAX) ?? 0 }
}

export function standardEinstellungen(): Einstellungen {
  return {
    eingerichtet: false, land: 'BB', regional: {}, farbwelt: 'fjord', modus: 'auto', arbeitsweise: 'schichten',
    stempeluhr: true, kwZeigen: false, erinnerung: '60', teilenName: '', planId: kennung(), urlaubTeilen: true,
    letzteSicherung: null, sicherungSpaeter: null, gesehen: [],
  }
}

export function leseEinstellungen(x: unknown): Einstellungen {
  const s = standardEinstellungen()
  const r = objekt(x)
  if (!r) return s
  const regional = objekt(r.regional) ?? {}
  return {
    eingerichtet: ja(r.eingerichtet, s.eingerichtet),
    land: istLand(r.land) ? r.land : s.land,
    regional: {
      ...(typeof regional.mariae === 'boolean' ? { mariae: regional.mariae } : {}),
      ...(typeof regional.fronleichnam === 'boolean' ? { fronleichnam: regional.fronleichnam } : {}),
      ...(typeof regional.friedensfest === 'boolean' ? { friedensfest: regional.friedensfest } : {}),
    },
    farbwelt: aus(r.farbwelt, FARBWELTEN, s.farbwelt),
    modus: aus(r.modus, ['auto', 'hell', 'dunkel'], s.modus),
    arbeitsweise: aus(r.arbeitsweise, ['schichten', 'fest', 'gemischt'], s.arbeitsweise),
    stempeluhr: ja(r.stempeluhr, s.stempeluhr),
    kwZeigen: ja(r.kwZeigen, s.kwZeigen),
    erinnerung: aus(r.erinnerung, ['keine', '30', '60', '120', 'vorabend'], s.erinnerung),
    teilenName: text(r.teilenName, 40),
    planId: typeof r.planId === 'string' && /^[A-Za-z0-9]{4,24}$/.test(r.planId) ? r.planId : s.planId,
    urlaubTeilen: ja(r.urlaubTeilen, s.urlaubTeilen),
    letzteSicherung: zahl(r.letzteSicherung, 0, ZEIT_MAX),
    sicherungSpaeter: zahl(r.sicherungSpaeter, 0, ZEIT_MAX),
    gesehen: liste(r.gesehen).filter((g): g is string => typeof g === 'string').slice(0, 100),
  }
}

export function leseMuster(x: unknown): Muster | null {
  const r = objekt(x)
  const kennzeichen = id(r?.id)
  if (!r || !kennzeichen) return null
  const felder = liste(r.felder).slice(0, 84).map((f) => id(f))
  return felder.length > 0 ? { id: kennzeichen, name: text(r.name, 60, 'Muster') || 'Muster', felder } : null
}

export function leseSicherung(inhalt: string): Gelesen {
  let roh: unknown
  try {
    roh = JSON.parse(inhalt.replace(/^\ufeff/, ''))
  } catch {
    return { ok: false, grund: 'keinJson' }
  }
  const r = objekt(roh)
  if (!r || r.app !== 'arbeitskalender') return { ok: false, grund: 'fremd' }
  if (typeof r.version !== 'number' || r.version > SICHERUNG_VERSION) return { ok: false, grund: 'zuneu' }
  let uebersprungen = 0
  const lies = <T>(x: unknown, f: (y: unknown, i: number) => T | null): T[] =>
    liste(x).flatMap((y, i) => {
      const z = f(y, i)
      if (z === null) uebersprungen++
      return z === null ? [] : [z]
    })
  const jobs = lies(r.jobs, leseJob)
  const vorlagen = lies(r.vorlagen, leseVorlage)
  const tage = lies(r.tage, leseTag)
  if (jobs.length === 0) return { ok: false, grund: 'leer' }
  // Einträge ohne passenden Job an den ersten Job hängen, statt sie zu verlieren
  const bekannt = new Set(jobs.map((j) => j.id))
  const erster = jobs[0] as Job
  for (const t of tage) for (const e of t.eintraege) if (!bekannt.has(e.jobId)) e.jobId = erster.id
  for (const v of vorlagen) if (v.jobId !== null && !bekannt.has(v.jobId)) v.jobId = erster.id
  const eindeutig = new Map<Datum, Tag>(tage.map((t) => [t.datum, t]))
  const erstellt = typeof r.erstellt === 'string' ? Date.parse(r.erstellt) : Number.NaN
  return {
    ok: true,
    uebersprungen,
    erstellt: Number.isNaN(erstellt) ? null : erstellt,
    bestand: {
      einstellungen: { ...leseEinstellungen(r.einstellungen), eingerichtet: true },
      jobs, vorlagen, tage: [...eindeutig.values()], plaene: lies(r.plaene, lesePlanEintrag), muster: lies(r.muster, leseMuster),
    },
  }
}
