// Stunden, Soll, Überstunden, Urlaub, geschätzter Verdienst – je Monat und je Jahr.
//
// Grundregeln (stehen so auch in der App unter „So wird gerechnet“):
// · Eine Schicht zählt ganz zu dem Tag, an dem sie beginnt.
// · Ist eine Zeit gestempelt, zählt die gestempelte, sonst die geplante.
// · Urlaub und Krankheit werden mit den Stunden gutgeschrieben, die geplant waren, sonst mit dem Tages-Soll.

import {
  ersterVon, letzterVon, monatPlus, monatVon, plusTage, tagNr, tageDesMonats, tageVonBis, tageZwischen, wochentag,
  wochenDesMonats, type Datum, type Monat,
} from './datum.ts'
import type { FeiertagSuche } from './feiertage.ts'
import type { Eintrag, Job, StiftFarbe, Tag, Vorlage } from './modell.ts'
import {
  anteile, gemesseneMinuten, geplanteMinuten, geplanteSpanne, hatZeiten, istAbschnitte, planAbschnitte,
  sonntagUndFeiertag, TAGESZEIT_NAMEN, tageszeit,
} from './schicht.ts'
import { heute, MINUTE, type Minuten, type Zeitpunkt } from './zeit.ts'

export interface Kontext {
  tage: ReadonlyMap<Datum, Tag>
  jobs: readonly Job[]
  vorlagen: readonly Vorlage[]
  feiertag: FeiertagSuche
  jetzt: Zeitpunkt
}

// ---------------------------------------------------------------- Soll

function solltageImMonat(job: Job, m: Monat): number {
  return tageDesMonats(m).filter((d) => job.solltage.includes(wochentag(d))).length
}

/** Stunden, die an diesem Wochentag üblich sind – Feiertage nicht beachtet. */
export function tagesSoll(job: Job, d: Datum): Minuten {
  if (!job.soll || !job.solltage.includes(wochentag(d))) return 0
  return job.soll.art === 'woche' ? job.soll.minuten / job.solltage.length : job.soll.minuten / solltageImMonat(job, monatVon(d))
}

/** Soll an diesem Tag. Bei Wochenstunden senkt ein Feiertag das Soll, feste Monatsstunden bleiben fest. */
export function sollAm(job: Job, d: Datum, feiertag: FeiertagSuche): Minuten {
  if (job.soll?.art === 'woche' && job.feiertagFrei && feiertag(d)) return 0
  return tagesSoll(job, d)
}

// ---------------------------------------------------------------- einzelner Tag

/**
 * Zählt dieser Tag als Urlaubstag? Eigene Angabe geht vor. War eine Schicht geplant: ja.
 * Sonst nur an üblichen Arbeitstagen, die kein Feiertag sind.
 */
export function urlaubstagWert(e: Eintrag, d: Datum, job: Job, feiertag: FeiertagSuche): number {
  if (e.art !== 'urlaub') return 0
  if (e.urlaubstag !== undefined) return e.urlaubstag
  if (hatZeiten(e)) return 1
  return job.solltage.includes(wochentag(d)) && !(job.feiertagFrei && feiertag(d)) ? 1 : 0
}

export const istVorbei = (e: Eintrag, d: Datum, jetzt: Zeitpunkt): boolean => {
  if (e.ist) return e.ist.bis !== null
  const s = geplanteSpanne(e, d)
  return s ? s[1] <= jetzt : d < heute(jetzt)
}

/** Netto-Minuten, die für einen Arbeitseintrag zählen: gestempelt vor geplant. */
export function zaehlendeMinuten(e: Eintrag, d: Datum, jetzt: Zeitpunkt): Minuten {
  return e.ist?.bis ? gemesseneMinuten(e.ist, jetzt) : geplanteMinuten(e, d)
}

interface TagesWert {
  geplant: Minuten
  gearbeitet: Minuten
  offen: Minuten
  urlaub: Minuten
  krank: Minuten
  feiertagFrei: Minuten
  soll: Minuten
  urlaubstage: number
  hatArbeit: boolean
  hatKrank: boolean
}

export function werteTag(job: Job, d: Datum, k: Kontext): TagesWert {
  const w: TagesWert = {
    geplant: 0, gearbeitet: 0, offen: 0, urlaub: 0, krank: 0, feiertagFrei: 0,
    soll: sollAm(job, d, k.feiertag), urlaubstage: 0, hatArbeit: false, hatKrank: false,
  }
  const eintraege = k.tage.get(d)?.eintraege.filter((e) => e.jobId === job.id) ?? []
  for (const e of eintraege) {
    if (e.art !== 'arbeit') continue
    w.hatArbeit = true
    w.geplant += geplanteMinuten(e, d)
    if (istVorbei(e, d, k.jetzt)) w.gearbeitet += zaehlendeMinuten(e, d, k.jetzt)
    else w.offen += geplanteMinuten(e, d)
  }
  for (const e of eintraege) {
    if (e.art === 'urlaub') {
      const wert = urlaubstagWert(e, d, job, k.feiertag)
      w.urlaubstage += wert
      w.urlaub += wert * (hatZeiten(e) ? geplanteMinuten(e, d) : w.soll)
    } else if (e.art === 'krank') {
      w.hatKrank = true
      const schon = e.ist?.bis ? gemesseneMinuten(e.ist, k.jetzt) : 0
      w.gearbeitet += schon
      w.krank += Math.max(0, hatZeiten(e) ? geplanteMinuten(e, d) - schon : w.soll - w.gearbeitet - w.offen - w.krank)
    }
  }
  if (job.soll?.art === 'woche' && job.feiertagFrei && !w.hatArbeit && k.feiertag(d)) w.feiertagFrei = tagesSoll(job, d)
  return w
}

// ---------------------------------------------------------------- Verdienst

export interface Posten {
  art: 'arbeit' | 'gehalt' | 'urlaub' | 'krank' | 'feiertagFrei' | 'nacht' | 'sonntag' | 'feiertag'
  minuten: Minuten | null
  prozent?: number
  cent: number
}
export interface Verdienst {
  cent: number
  posten: Posten[]
}

/** Stundenlohn in Cent; beim Monatsgehalt aus den Vertragsstunden berechnet (Woche × 13 ÷ 3). */
export function stundenlohn(job: Job): number | null {
  if (!job.lohn) return null
  if (job.lohn.art === 'stunde') return job.lohn.cent
  if (!job.soll || job.soll.minuten <= 0) return null
  const stundenImMonat = job.soll.art === 'monat' ? job.soll.minuten / 60 : ((job.soll.minuten / 60) * 13) / 3
  return job.lohn.cent / stundenImMonat
}

// ---------------------------------------------------------------- Monat

export interface JobAuswertung {
  jobId: string
  /** alle Schichten laut Plan */
  geplant: Minuten
  /** abgeschlossene Schichten: gestempelt, sonst laut Plan */
  gearbeitet: Minuten
  /** noch kommende Schichten laut Plan */
  offen: Minuten
  urlaub: Minuten
  krank: Minuten
  feiertagFrei: Minuten
  soll: Minuten | null
  /** gearbeitet + offen + Urlaub + krank − Soll */
  differenz: Minuten | null
  nacht: Minuten
  sonntag: Minuten
  feiertag: Minuten
  gestempelt: { anzahl: number; minuten: Minuten; geplant: Minuten }
  verdienst: Verdienst | null
  urlaubstage: number
  krankTage: number
  eintraege: number
}

function leereJobAuswertung(job: Job): JobAuswertung {
  return {
    jobId: job.id, geplant: 0, gearbeitet: 0, offen: 0, urlaub: 0, krank: 0, feiertagFrei: 0,
    soll: job.soll ? 0 : null, differenz: null, nacht: 0, sonntag: 0, feiertag: 0,
    gestempelt: { anzahl: 0, minuten: 0, geplant: 0 }, verdienst: null, urlaubstage: 0, krankTage: 0, eintraege: 0,
  }
}

function werteJob(job: Job, m: Monat, k: Kontext): JobAuswertung {
  const a = leereJobAuswertung(job)
  const extra = { nurSonntag: 0, nurFeiertag: 0, beides: 0 }
  const z = job.zuschlaege
  for (const d of tageDesMonats(m)) {
    const w = werteTag(job, d, k)
    a.geplant += w.geplant
    a.gearbeitet += w.gearbeitet
    a.offen += w.offen
    a.urlaub += w.urlaub
    a.krank += w.krank
    a.feiertagFrei += w.feiertagFrei
    if (a.soll !== null) a.soll += w.soll
    a.urlaubstage += w.urlaubstage
    if (w.hatKrank) a.krankTage++
    for (const e of k.tage.get(d)?.eintraege ?? []) {
      if (e.jobId !== job.id) continue
      a.eintraege++
      if (e.art !== 'arbeit' && !(e.art === 'krank' && e.ist?.bis)) continue
      const abschnitte = e.ist?.bis ? istAbschnitte(e.ist) : planAbschnitte(e, d)
      const t = anteile(abschnitte, k.feiertag, z.nachtVon, z.nachtBis)
      a.nacht += t.nacht
      a.sonntag += t.sonntag
      a.feiertag += t.feiertag
      const s = sonntagUndFeiertag(abschnitte, k.feiertag)
      extra.nurSonntag += s.nurSonntag
      extra.nurFeiertag += s.nurFeiertag
      extra.beides += s.beides
      if (e.ist?.bis && e.art === 'arbeit') {
        a.gestempelt.anzahl++
        a.gestempelt.minuten += gemesseneMinuten(e.ist, k.jetzt)
        a.gestempelt.geplant += geplanteMinuten(e, d)
      }
    }
  }
  if (a.soll !== null) a.differenz = a.gearbeitet + a.offen + a.urlaub + a.krank - a.soll
  a.verdienst = a.eintraege > 0 ? verdienst(job, a, extra) : null
  return a
}

function verdienst(job: Job, a: JobAuswertung, extra: { nurSonntag: Minuten; nurFeiertag: Minuten; beides: Minuten }): Verdienst | null {
  if (!job.lohn) return null
  const satz = stundenlohn(job)
  const posten: Posten[] = []
  const zeit = (art: Posten['art'], minuten: Minuten, prozent?: number) => {
    if (satz === null || minuten <= 0) return
    const cent = Math.round((minuten / 60) * satz * (prozent === undefined ? 1 : prozent / 100))
    posten.push({ art, minuten, cent, ...(prozent === undefined ? {} : { prozent }) })
  }
  if (job.lohn.art === 'monat') posten.push({ art: 'gehalt', minuten: null, cent: job.lohn.cent })
  else {
    zeit('arbeit', a.gearbeitet + a.offen)
    if (job.bezahltFrei) {
      zeit('urlaub', a.urlaub)
      zeit('krank', a.krank)
      zeit('feiertagFrei', a.feiertagFrei)
    }
  }
  const { nacht, sonntag, feiertag } = job.zuschlaege
  if (nacht) zeit('nacht', a.nacht, nacht)
  // Fällt ein Feiertag auf einen Sonntag, gilt nur der höhere Zuschlag.
  const so = sonntag ?? 0
  const fe = feiertag ?? 0
  if (so > 0) zeit('sonntag', extra.nurSonntag + (so > fe ? extra.beides : 0), so)
  if (fe > 0) zeit('feiertag', extra.nurFeiertag + (fe >= so ? extra.beides : 0), fe)
  return { cent: posten.reduce((s, p) => s + p.cent, 0), posten }
}

export interface SchichtZahl {
  /** Kennung der Vorlage oder die Tageszeit bei freien Zeiten */
  id: string
  name: string
  kuerzel: string
  farbe: StiftFarbe
  anzahl: number
  minuten: Minuten
}

export interface KurzeRuhe {
  von: Datum
  bis: Datum
  minuten: Minuten
}

export interface MonatsAuswertung {
  monat: Monat
  jobs: JobAuswertung[]
  schichten: SchichtZahl[]
  arbeitstage: number
  wochenenden: { frei: number; gesamt: number }
  laengsteStrecke: number
  kurzeRuhe: KurzeRuhe[]
  eintraege: number
}

const FARBE_OHNE_VORLAGE: Record<string, StiftFarbe> = { frueh: 'sonne', tag: 'himmel', spaet: 'koralle', nacht: 'nacht' }

export function zaehleSchichten(tage: Datum[], k: Kontext, jobId: string | null): SchichtZahl[] {
  const nachId = new Map<string, SchichtZahl>()
  const vorlagen = new Map(k.vorlagen.map((v) => [v.id, v]))
  for (const d of tage) {
    for (const e of k.tage.get(d)?.eintraege ?? []) {
      if (e.art !== 'arbeit' || (jobId && e.jobId !== jobId)) continue
      const v = e.vorlageId ? vorlagen.get(e.vorlageId) : undefined
      const zeit = hatZeiten(e) ? tageszeit(e.von, e.bis) : 'tag'
      const id = v?.id ?? `~${zeit}`
      let z = nachId.get(id)
      if (!z) {
        z = v
          ? { id, name: v.name, kuerzel: v.kuerzel, farbe: v.farbe, anzahl: 0, minuten: 0 }
          : { id, name: `Eigene Zeit, ${TAGESZEIT_NAMEN[zeit].name}`, kuerzel: TAGESZEIT_NAMEN[zeit].kuerzel, farbe: FARBE_OHNE_VORLAGE[zeit] ?? 'himmel', anzahl: 0, minuten: 0 }
        nachId.set(id, z)
      }
      z.anzahl++
      z.minuten += zaehlendeMinuten(e, d, k.jetzt)
    }
  }
  return [...nachId.values()].sort((a, b) => b.anzahl - a.anzahl || a.name.localeCompare(b.name, 'de'))
}

const arbeitetAm = (d: Datum, k: Kontext, jobId: string | null): boolean =>
  k.tage.get(d)?.eintraege.some((e) => e.art === 'arbeit' && (!jobId || e.jobId === jobId)) ?? false

/** Frei heißt: An Samstag und Sonntag beginnt keine Schicht. Das Wochenende gehört zum Monat seines Samstags. */
export function freieWochenenden(m: Monat, k: Kontext, jobId: string | null): { frei: number; gesamt: number } {
  const samstage = tageDesMonats(m).filter((d) => wochentag(d) === 5)
  return { gesamt: samstage.length, frei: samstage.filter((d) => !arbeitetAm(d, k, jobId) && !arbeitetAm(plusTage(d, 1), k, jobId)).length }
}

export function laengsteStrecke(m: Monat, k: Kontext, jobId: string | null): number {
  let laenge = 0
  let beste = 0
  const [von, bis] = [ersterVon(m), letzterVon(m)]
  for (const d of tageVonBis(plusTage(von, -31), plusTage(bis, 31))) {
    if (arbeitetAm(d, k, jobId)) {
      laenge++
      // zählt, sobald die Strecke in den Monat hineinreicht
      if (d >= von && plusTage(d, 1 - laenge) <= bis) beste = Math.max(beste, laenge)
    } else laenge = 0
  }
  return beste
}

export const MINDESTRUHE = 11 * 60

/** Weniger als 11 Stunden zwischen dem letzten Ende eines Arbeitstags und dem nächsten Beginn (über alle Jobs). */
export function kurzeRuhezeiten(m: Monat, k: Kontext): KurzeRuhe[] {
  const aus: KurzeRuhe[] = []
  let vorher: { d: Datum; ende: Zeitpunkt } | null = null
  for (const d of tageVonBis(plusTage(ersterVon(m), -2), letzterVon(m))) {
    let beginn = Infinity
    let ende = -Infinity
    for (const e of k.tage.get(d)?.eintraege ?? []) {
      if (e.art !== 'arbeit') continue
      const s = e.ist?.bis ? [e.ist.von, e.ist.bis] as const : geplanteSpanne(e, d)
      if (!s) continue
      beginn = Math.min(beginn, s[0])
      ende = Math.max(ende, s[1])
    }
    if (beginn === Infinity) continue
    if (vorher && monatVon(d) === m) {
      const ruhe = (beginn - vorher.ende) / MINUTE
      if (ruhe < MINDESTRUHE) aus.push({ von: vorher.d, bis: d, minuten: Math.max(0, ruhe) })
    }
    vorher = { d, ende }
  }
  return aus
}

export function werteMonat(m: Monat, k: Kontext, jobId: string | null = null): MonatsAuswertung {
  const tage = tageDesMonats(m)
  const jobs = k.jobs.filter((j) => (jobId ? j.id === jobId : true)).map((j) => werteJob(j, m, k))
  return {
    monat: m,
    jobs,
    schichten: zaehleSchichten(tage, k, jobId),
    arbeitstage: tage.filter((d) => arbeitetAm(d, k, jobId)).length,
    wochenenden: freieWochenenden(m, k, jobId),
    laengsteStrecke: laengsteStrecke(m, k, jobId),
    kurzeRuhe: kurzeRuhezeiten(m, k),
    eintraege: jobs.reduce((s, j) => s + j.eintraege, 0),
  }
}

/** Zwölf Monate; Monate ohne Einträge bleiben beim Zusammenzählen außen vor. */
export function werteJahr(jahr: number, k: Kontext, jobId: string | null = null): MonatsAuswertung[] {
  return Array.from({ length: 12 }, (_, i) => werteMonat(monatPlus(`${jahr}-01`, i), k, jobId))
}

export function summiere(teile: JobAuswertung[]): Omit<JobAuswertung, 'jobId'> {
  const s = {
    geplant: 0, gearbeitet: 0, offen: 0, urlaub: 0, krank: 0, feiertagFrei: 0, soll: null as number | null, differenz: null as number | null,
    nacht: 0, sonntag: 0, feiertag: 0, gestempelt: { anzahl: 0, minuten: 0, geplant: 0 }, verdienst: null as Verdienst | null,
    urlaubstage: 0, krankTage: 0, eintraege: 0,
  }
  const posten = new Map<string, Posten>()
  for (const t of teile) {
    s.geplant += t.geplant
    s.gearbeitet += t.gearbeitet
    s.offen += t.offen
    s.urlaub += t.urlaub
    s.krank += t.krank
    s.feiertagFrei += t.feiertagFrei
    if (t.soll !== null) s.soll = (s.soll ?? 0) + t.soll
    if (t.differenz !== null) s.differenz = (s.differenz ?? 0) + t.differenz
    s.nacht += t.nacht
    s.sonntag += t.sonntag
    s.feiertag += t.feiertag
    s.gestempelt.anzahl += t.gestempelt.anzahl
    s.gestempelt.minuten += t.gestempelt.minuten
    s.gestempelt.geplant += t.gestempelt.geplant
    s.urlaubstage += t.urlaubstage
    s.krankTage += t.krankTage
    s.eintraege += t.eintraege
    if (!t.verdienst) continue
    s.verdienst ??= { cent: 0, posten: [] }
    s.verdienst.cent += t.verdienst.cent
    for (const p of t.verdienst.posten) {
      const schluessel = `${p.art}${p.prozent ?? ''}`
      const da = posten.get(schluessel)
      if (da) {
        da.cent += p.cent
        if (da.minuten !== null && p.minuten !== null) da.minuten += p.minuten
      } else posten.set(schluessel, { ...p })
    }
  }
  if (s.verdienst) s.verdienst.posten = [...posten.values()]
  return s
}

// ---------------------------------------------------------------- Wochen (für das Diagramm)

export interface WochenWert {
  montag: Datum
  minuten: Minuten
  soll: Minuten | null
}

/** Stunden je ganzer Woche (auch Tage aus dem Nachbarmonat). */
export function werteWochen(m: Monat, k: Kontext, jobId: string | null = null): WochenWert[] {
  const jobs = k.jobs.filter((j) => (jobId ? j.id === jobId : true))
  const mitSoll = jobs.some((j) => j.soll)
  return wochenDesMonats(m).map((woche) => {
    let minuten = 0
    let soll = 0
    for (const d of woche) {
      for (const j of jobs) {
        const w = werteTag(j, d, k)
        minuten += w.gearbeitet + w.offen
        soll += w.soll
      }
    }
    return { montag: woche[0] as Datum, minuten, soll: mitSoll ? soll : null }
  })
}

// ---------------------------------------------------------------- Überstunden-Konto

export interface Kontostand {
  minuten: Minuten
  ab: Datum
  /** letzter mitgezählter Tag (gestern) */
  bis: Datum
}

export function ersterEintrag(tage: ReadonlyMap<Datum, Tag>, jobId: string | null = null): Datum | null {
  let erster: Datum | null = null
  for (const [d, t] of tage) {
    if ((erster === null || d < erster) && t.eintraege.some((e) => !jobId || e.jobId === jobId)) erster = d
  }
  return erster
}

/** Stand gestern Abend: Startwert + (gearbeitet + Urlaub + krank − Soll) über alle Tage seit Beginn. */
export function kontostand(job: Job, k: Kontext): Kontostand | null {
  if (!job.soll) return null
  const ab = job.konto.ab ?? ersterEintrag(k.tage, job.id)
  if (!ab) return null
  const bis = plusTage(heute(k.jetzt), -1)
  let minuten = job.konto.start
  for (let n = tagNr(ab); n <= tagNr(bis); n++) {
    const w = werteTag(job, plusTage(ab, n - tagNr(ab)), k)
    minuten += w.gearbeitet + w.offen + w.urlaub + w.krank - w.soll
  }
  return { minuten, ab, bis }
}

// ---------------------------------------------------------------- Urlaub im Jahr

export interface UrlaubsStand {
  anspruch: number | null
  genommen: number
  geplant: number
  uebrig: number | null
}

export function urlaubImJahr(job: Job, jahr: number, k: Kontext): UrlaubsStand {
  const h = heute(k.jetzt)
  let genommen = 0
  let geplant = 0
  for (const [d, t] of k.tage) {
    if (!d.startsWith(String(jahr))) continue
    for (const e of t.eintraege) {
      if (e.jobId !== job.id || e.art !== 'urlaub') continue
      const wert = urlaubstagWert(e, d, job, k.feiertag)
      if (d < h) genommen += wert
      else geplant += wert
    }
  }
  const anspruch = job.urlaubstage === null ? null : job.urlaubstage + (job.resturlaub[String(jahr)] ?? 0)
  return { anspruch, genommen, geplant, uebrig: anspruch === null ? null : anspruch - genommen - geplant }
}

// ---------------------------------------------------------------- Minijob

/** Verdienstgrenze im Monat in Cent. Stand: Dezember 2026, ohne Gewähr. */
export const MINIJOB_GRENZEN: Record<number, number> = { 2025: 55_600, 2026: 60_300, 2027: 63_300 }
export const MINIJOB_STAND = 'Dezember 2026'

export function minijobGrenze(jahr: number): { cent: number; jahr: number } {
  const bekannt = Object.keys(MINIJOB_GRENZEN).map(Number).sort((a, b) => a - b)
  const passend = bekannt.filter((j) => j <= jahr).pop() ?? (bekannt[0] as number)
  return { cent: MINIJOB_GRENZEN[passend] as number, jahr: passend }
}

// ---------------------------------------------------------------- nächste Schicht

export interface Lage {
  /** läuft gerade (laut Plan oder gestempelt) */
  jetzt: { datum: Datum; eintrag: Eintrag; von: Zeitpunkt; bis: Zeitpunkt } | null
  /** nächste Schicht, die noch nicht begonnen hat */
  naechste: { datum: Datum; eintrag: Eintrag; von: Zeitpunkt; bis: Zeitpunkt } | null
  /** letzte Schicht, die heute zu Ende ging */
  geschafft: { datum: Datum; eintrag: Eintrag } | null
  /** Belegung von heute ohne Arbeit */
  heuteArt: 'urlaub' | 'krank' | 'frei' | null
  /** Ist nach heute irgendetwas geplant? */
  tageBisNaechste: number | null
}

export function lage(k: Pick<Kontext, 'tage' | 'jetzt'>, weitBis = 120): Lage {
  const h = heute(k.jetzt)
  const l: Lage = { jetzt: null, naechste: null, geschafft: null, heuteArt: null, tageBisNaechste: null }
  for (let i = -1; i <= weitBis && !l.naechste; i++) {
    const d = plusTage(h, i)
    const schichten = (k.tage.get(d)?.eintraege ?? [])
      .filter((e) => e.art === 'arbeit')
      .flatMap((e) => {
        // ohne Plan eingestempelt: dann zählt die gestempelte Zeit
        const s = geplanteSpanne(e, d) ?? (e.ist ? [e.ist.von, e.ist.bis ?? k.jetzt] as const : null)
        return s ? [{ datum: d, eintrag: e, von: s[0], bis: s[1] }] : []
      })
      .sort((a, b) => a.von - b.von)
    for (const s of schichten) {
      const ist = s.eintrag.ist
      const laeuft = ist ? ist.bis === null : s.von <= k.jetzt && k.jetzt < s.bis
      if (laeuft) l.jetzt ??= s
      else if (ist || s.bis <= k.jetzt) {
        const ende = ist?.bis ?? s.bis
        if (heute(ende) === h && (ist || ende <= k.jetzt)) l.geschafft = { datum: d, eintrag: s.eintrag }
      } else if (s.von > k.jetzt) {
        l.naechste ??= s
      }
    }
  }
  if (l.naechste) l.tageBisNaechste = tageZwischen(h, l.naechste.datum)
  const heutige = k.tage.get(h)?.eintraege ?? []
  if (!heutige.some((e) => e.art === 'arbeit')) {
    l.heuteArt = (['krank', 'urlaub', 'frei'] as const).find((a) => heutige.some((e) => e.art === a)) ?? null
  }
  return l
}
