// Plan teilen per Link: Der ganze Plan steckt zusammengepackt hinter dem # der Adresse. Kein Server ist beteiligt –
// was hinter # steht, schickt der Browser nie an die Webseite.
//
// Enthalten sind nur: Name (freiwillig), Bundesland, Tage, Uhrzeiten, Name/Kürzel/Farbe der Schichten.
// Nie enthalten: Lohn, Notizen, Tausch, gestempelte Zeiten. „Krank“ wird als „frei“ geteilt.

import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate'
import { ausTagNr, istDatum, plusTage, tageVonBis, tagNr, type Datum } from './datum.ts'
import { istLand, LAENDER, type Land } from './feiertage.ts'
import { STIFTFARBEN, type FremderPlan, type GeteilterTag, type GeteilteSchicht, type Job, type Tag, type Vorlage } from './modell.ts'
import { hatZeiten, TAGESZEIT_NAMEN, tageszeit } from './schicht.ts'

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const NULLTAG = tagNr('2026-01-01')
/** Längster Link, den wir lesen (schützt vor absichtlich riesigen Links). */
const MAX_LAENGE = 24_000
const MAX_TAGE = 800
const MAX_TYPEN = 400

export interface TeilenAuswahl {
  planId: string
  name: string
  land: Land
  stand: Datum
  von: Datum
  bis: Datum
  /** false: Urlaub erscheint als „frei“ */
  urlaubZeigen: boolean
}

/** Macht aus den eigenen Tagen einen Plan, wie ihn andere sehen dürfen. */
export function planZumTeilen(a: TeilenAuswahl, tage: ReadonlyMap<Datum, Tag>, vorlagen: readonly Vorlage[], jobs: readonly Job[]): FremderPlan {
  const nachId = new Map(vorlagen.map((v) => [v.id, v]))
  const jobName = new Map(jobs.map((j) => [j.id, j.name]))
  const mehrereJobs = jobs.filter((j) => !j.archiv).length > 1
  const aus: GeteilterTag[] = tageVonBis(a.von, a.bis).map((d) => {
    const eintraege = tage.get(d)?.eintraege ?? []
    const schichten = eintraege.flatMap((e): GeteilteSchicht[] => {
      if (e.art !== 'arbeit' || !hatZeiten(e)) return []
      const v = e.vorlageId ? nachId.get(e.vorlageId) : undefined
      const t = tageszeit(e.von, e.bis)
      const name = v?.name ?? e.name ?? 'Arbeit'
      const job = mehrereJobs ? jobName.get(e.jobId) : undefined
      return [{
        name: job && job !== name ? `${name}, ${job}` : name,
        kuerzel: v?.kuerzel ?? TAGESZEIT_NAMEN[t].kuerzel,
        farbe: v?.farbe ?? 'himmel',
        von: e.von, bis: e.bis,
      }]
    })
    if (schichten.length > 0) return { art: 'arbeit', schichten }
    if (eintraege.length === 0) return { art: 'leer' }
    return { art: a.urlaubZeigen && eintraege.some((e) => e.art === 'urlaub') ? 'urlaub' : 'frei' }
  })
  while (aus.length > 0 && aus[aus.length - 1]?.art === 'leer') aus.pop()
  return { id: a.planId, name: a.name.trim(), land: a.land, stand: a.stand, start: a.von, tage: aus }
}

// ---------------------------------------------------------------- packen

function base64url(b: Uint8Array): string {
  let s = ''
  for (const x of b) s += String.fromCharCode(x)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function vonBase64url(s: string): Uint8Array {
  const roh = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(roh, (c) => c.charCodeAt(0))
}

/** Prüfzeichen, damit ein abgeschnittener Link erkannt wird (FNV-1a, 24 Bit). */
function pruefzeichen(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  let aus = ''
  for (let i = 0; i < 4; i++) {
    aus += ABC[h % 62]
    h = Math.floor(h / 62)
  }
  return aus
}

const zeichenFuer = (i: number): string => (i < 62 ? (ABC[i] as string) : `~${ABC[Math.floor(i / 62)]}${ABC[i % 62]}`)

export function packePlan(p: FremderPlan): string {
  const typen: [string, string, number, number, number][] = []
  const stelle = new Map<string, number>()
  const nummer = (s: GeteilteSchicht): number => {
    const schluessel = JSON.stringify([s.name, s.kuerzel, s.farbe, s.von, s.bis])
    let i = stelle.get(schluessel)
    if (i === undefined) {
      i = typen.length
      typen.push([s.name, s.kuerzel, STIFTFARBEN.indexOf(s.farbe), s.von, s.bis])
      stelle.set(schluessel, i)
    }
    return i
  }
  const zeichen = p.tage.map((t) => {
    if (t.art !== 'arbeit') return t.art === 'leer' ? '.' : t.art === 'frei' ? '-' : '*'
    const s = t.schichten.map((x) => zeichenFuer(nummer(x))).join('')
    return t.schichten.length === 1 ? s : `(${s})`
  }).join('')
  const daten = JSON.stringify([
    p.id, p.name, Object.keys(LAENDER).indexOf(p.land), tagNr(p.stand) - NULLTAG, tagNr(p.start) - NULLTAG, typen, zeichen,
  ])
  const text = base64url(deflateSync(strToU8(daten), { level: 9 }))
  return `1${pruefzeichen(text)}${text}`
}

// ---------------------------------------------------------------- auspacken (fremde Daten: alles prüfen)

export type Ausgepackt = { ok: true; plan: FremderPlan } | { ok: false; grund: 'unvollstaendig' | 'zuneu' | 'unlesbar' }

const istGanz = (x: unknown, von: number, bis: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= von && x <= bis
// Steuer- und unsichtbare Richtungszeichen aus fremden Texten entfernen
const sauber = (x: string, max: number): string => Array.from(x.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')).slice(0, max).join('').trim()

export function entpackePlan(text: string): Ausgepackt {
  const t = text.trim()
  if (t.length < 8) return { ok: false, grund: 'unvollstaendig' }
  if (t.length > MAX_LAENGE) return { ok: false, grund: 'unlesbar' }
  if (!t.startsWith('1')) return { ok: false, grund: /^[2-9]/.test(t) ? 'zuneu' : 'unlesbar' }
  const inhalt = t.slice(5)
  if (pruefzeichen(inhalt) !== t.slice(1, 5)) return { ok: false, grund: 'unvollstaendig' }
  try {
    const daten: unknown = JSON.parse(strFromU8(inflateSync(vonBase64url(inhalt))))
    const plan = lesePlan(daten)
    return plan ? { ok: true, plan } : { ok: false, grund: 'unlesbar' }
  } catch {
    return { ok: false, grund: 'unlesbar' }
  }
}

function lesePlan(d: unknown): FremderPlan | null {
  if (!Array.isArray(d) || d.length < 7) return null
  const [id, name, landNr, stand, start, typenRoh, zeichen] = d as unknown[]
  if (typeof id !== 'string' || !/^[A-Za-z0-9]{4,24}$/.test(id) || typeof name !== 'string') return null
  if (!istGanz(landNr, 0, 15) || !istGanz(stand, -4000, 40_000) || !istGanz(start, -4000, 40_000)) return null
  if (!Array.isArray(typenRoh) || typenRoh.length > MAX_TYPEN || typeof zeichen !== 'string') return null
  const typen: GeteilteSchicht[] = []
  for (const x of typenRoh as unknown[]) {
    if (!Array.isArray(x)) return null
    const [n, k, f, von, bis] = x as unknown[]
    if (typeof n !== 'string' || typeof k !== 'string') return null
    if (!istGanz(f, 0, STIFTFARBEN.length - 1) || !istGanz(von, 0, 1439) || !istGanz(bis, 0, 1439)) return null
    typen.push({ name: sauber(n, 60) || 'Arbeit', kuerzel: sauber(k, 3) || 'A', farbe: STIFTFARBEN[f] as (typeof STIFTFARBEN)[number], von, bis })
  }
  const tage = leseZeichen(zeichen, typen)
  const land = Object.keys(LAENDER)[landNr]
  if (!tage || !istLand(land)) return null
  const startDatum = ausTagNr(start + NULLTAG)
  const standDatum = ausTagNr(stand + NULLTAG)
  if (!istDatum(startDatum) || !istDatum(standDatum)) return null
  return { id, name: sauber(name, 40), land, stand: standDatum, start: startDatum, tage }
}

function leseZeichen(z: string, typen: GeteilteSchicht[]): GeteilterTag[] | null {
  const tage: GeteilterTag[] = []
  let i = 0
  const schicht = (): GeteilteSchicht | null => {
    let nr = ABC.indexOf(z[i] ?? '!')
    if (z[i] === '~') {
      nr = ABC.indexOf(z[i + 1] ?? '!') * 62 + ABC.indexOf(z[i + 2] ?? '!')
      i += 2
    }
    i++
    return typen[nr] ?? null
  }
  while (i < z.length) {
    if (tage.length >= MAX_TAGE) return null
    const c = z[i]
    if (c === '.' || c === '-' || c === '*') {
      tage.push({ art: c === '.' ? 'leer' : c === '-' ? 'frei' : 'urlaub' })
      i++
    } else if (c === '(') {
      i++
      const schichten: GeteilteSchicht[] = []
      while (i < z.length && z[i] !== ')') {
        const s = schicht()
        if (!s || schichten.length >= 8) return null
        schichten.push(s)
      }
      if (z[i] !== ')' || schichten.length === 0) return null
      i++
      tage.push({ art: 'arbeit', schichten })
    } else {
      const s = schicht()
      if (!s) return null
      tage.push({ art: 'arbeit', schichten: [s] })
    }
  }
  return tage
}

// ---------------------------------------------------------------- ansehen

/** Fremden Plan in dieselbe Form bringen wie den eigenen – dann zeigt ihn dasselbe Monatsblatt an. */
export function alsTage(p: FremderPlan): { tage: Map<Datum, Tag>; vorlagen: Vorlage[]; bis: Datum } {
  const tage = new Map<Datum, Tag>()
  const vorlagen = new Map<string, Vorlage>()
  const vorlage = (s: GeteilteSchicht): Vorlage => {
    const id = JSON.stringify([s.name, s.kuerzel, s.farbe, s.von, s.bis])
    let v = vorlagen.get(id)
    if (!v) vorlagen.set(id, (v = { id, jobId: null, art: 'arbeit', name: s.name, kuerzel: s.kuerzel, farbe: s.farbe, von: s.von, bis: s.bis, pause: 0, reihe: vorlagen.size }))
    return v
  }
  p.tage.forEach((t, i) => {
    if (t.art === 'leer') return
    const datum = plusTage(p.start, i)
    const eintraege = t.art === 'arbeit'
      ? t.schichten.map((s, n) => ({ id: `${p.id}${datum}${n}`, jobId: p.id, art: 'arbeit' as const, vorlageId: vorlage(s).id, von: s.von, bis: s.bis, pause: 0 }))
      : [{ id: `${p.id}${datum}`, jobId: p.id, art: t.art, vorlageId: null, von: null, bis: null, pause: 0 }]
    tage.set(datum, { datum, eintraege, geaendert: 0 })
  })
  return { tage, vorlagen: [...vorlagen.values()], bis: plusTage(p.start, Math.max(0, p.tage.length - 1)) }
}
