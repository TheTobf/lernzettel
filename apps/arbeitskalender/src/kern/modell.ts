// Was die App speichert. Alles liegt nur auf dem Gerät (IndexedDB) und genauso in der Sicherungsdatei.

import type { Datum } from './datum.ts'
import type { Land, Regional } from './feiertage.ts'
import type { Minuten, Zeitpunkt } from './zeit.ts'

export const STIFTFARBEN = [
  'sonne', 'mandarine', 'koralle', 'rosa', 'flieder', 'himmel', 'lagune',
  'minze', 'wiese', 'sand', 'stein', 'nacht', 'tanne', 'beere',
] as const
export type StiftFarbe = (typeof STIFTFARBEN)[number]

export const FARBWELTEN = ['fjord', 'moos', 'aprikose', 'pflaume', 'zitrone', 'kiesel'] as const
export type Farbwelt = (typeof FARBWELTEN)[number]

export type Modus = 'auto' | 'hell' | 'dunkel'

/** Womit ein Tag belegt sein kann. */
export type Art = 'arbeit' | 'urlaub' | 'krank' | 'frei'

export interface Zuschlaege {
  /** Prozent oder null = aus */
  nacht: number | null
  nachtVon: Minuten
  nachtBis: Minuten
  sonntag: number | null
  feiertag: number | null
}

export interface Job {
  id: string
  name: string
  reihe: number
  /** freiwillig; Beträge in Cent */
  lohn: { art: 'stunde' | 'monat'; cent: number } | null
  /** Stunden laut Vertrag, in Minuten; null = nicht angegeben */
  soll: { art: 'woche' | 'monat'; minuten: Minuten } | null
  /** Wochentage, auf die sich die Vertragsstunden verteilen (0 = Montag) */
  solltage: number[]
  /** Ein Feiertag an einem solchen Wochentag senkt das Soll. */
  feiertagFrei: boolean
  /** Urlaub, Krankheit und Feiertage beim geschätzten Verdienst mitrechnen */
  bezahltFrei: boolean
  /** Urlaubstage im Jahr */
  urlaubstage: number | null
  /** Resturlaub aus dem Vorjahr, je Jahr: { '2027': 3 } */
  resturlaub: Record<string, number>
  zuschlaege: Zuschlaege
  minijob: boolean
  /** Überstunden-Konto: zählt ab diesem Tag (null = ab dem ersten Eintrag) mit diesem Startwert */
  konto: { ab: Datum | null; start: Minuten }
  archiv?: boolean
}

/** Eine Schicht zum Eintragen – in der App als Textmarker zu sehen. */
export interface Vorlage {
  id: string
  /** null = gilt für alle Jobs (Urlaub, krank, frei) */
  jobId: string | null
  art: Art
  name: string
  kuerzel: string
  farbe: StiftFarbe
  von: Minuten | null
  bis: Minuten | null
  pause: Minuten
  reihe: number
  archiv?: boolean
}

export interface Messung {
  von: Zeitpunkt
  bis: Zeitpunkt | null
  pausen: { von: Zeitpunkt; bis: Zeitpunkt | null }[]
  /** Pause von Hand in Minuten; gilt statt der gestempelten Pausen */
  pauseVonHand?: Minuten
}

export interface Eintrag {
  id: string
  jobId: string
  art: Art
  vorlageId: string | null
  /** geplante Zeit; bei Urlaub/krank/frei bleibt hier stehen, was sonst gewesen wäre */
  von: Minuten | null
  bis: Minuten | null
  pause: Minuten
  /** nur bei Zeiten ohne Vorlage */
  name?: string
  ist?: Messung
  /** Mit wem getauscht? */
  tausch?: string
  /** Wie viel Urlaubstag zählt dieser Tag? Ohne Angabe entscheidet die App. */
  urlaubstag?: 0 | 0.5 | 1
}

export const SYMBOLE = ['geburtstag', 'arzt', 'herz', 'stern', 'reise', 'fest', 'lernen', 'wichtig'] as const
export type Symbol_ = (typeof SYMBOLE)[number]

export interface Tag {
  datum: Datum
  eintraege: Eintrag[]
  notiz?: string
  symbol?: Symbol_
  /** letzte Änderung – damit der Handy-Kalender neuere Fassungen erkennt */
  geaendert: Zeitpunkt
}

export type Arbeitsweise = 'schichten' | 'fest' | 'gemischt'

export interface Einstellungen {
  eingerichtet: boolean
  land: Land
  regional: Regional
  farbwelt: Farbwelt
  modus: Modus
  arbeitsweise: Arbeitsweise
  stempeluhr: boolean
  kwZeigen: boolean
  /** Erinnerung in der Kalenderdatei */
  erinnerung: 'keine' | '30' | '60' | '120' | 'vorabend'
  /** steht beim Teilen als „Plan von …“ */
  teilenName: string
  /** Kennung dieses Plans, damit ein neuer Link beim Empfänger den alten ersetzt */
  planId: string
  urlaubTeilen: boolean
  letzteSicherung: Zeitpunkt | null
  sicherungSpaeter: Zeitpunkt | null
  /** kleine Hinweise, die schon weggetippt wurden */
  gesehen: string[]
}

/** Ein geteilter Plan von jemand anderem. */
export interface FremderPlan {
  id: string
  name: string
  land: Land
  /** Tag, an dem der Link erstellt wurde */
  stand: Datum
  start: Datum
  tage: GeteilterTag[]
  gespeichert?: Zeitpunkt
}

export interface GeteilteSchicht {
  name: string
  kuerzel: string
  farbe: StiftFarbe
  von: Minuten
  bis: Minuten
}
export type GeteilterTag = { art: 'leer' | 'frei' | 'urlaub' } | { art: 'arbeit'; schichten: GeteilteSchicht[] }

export interface Muster {
  id: string
  name: string
  /** eine Vorlagen-Kennung je Tag, null = nichts eintragen */
  felder: (string | null)[]
}

export const OHNE_ZUSCHLAG: Zuschlaege = { nacht: null, nachtVon: 23 * 60, nachtBis: 6 * 60, sonntag: null, feiertag: null }

export function neuerJob(id: string, name: string, reihe = 0): Job {
  return {
    id, name, reihe,
    lohn: null,
    soll: null,
    solltage: [0, 1, 2, 3, 4],
    feiertagFrei: true,
    bezahltFrei: true,
    urlaubstage: null,
    resturlaub: {},
    zuschlaege: { ...OHNE_ZUSCHLAG },
    minijob: false,
    konto: { ab: null, start: 0 },
  }
}

export function kennung(): string {
  const b = new Uint8Array(8)
  crypto.getRandomValues(b)
  return Array.from(b, (x) => x.toString(36).padStart(2, '0')).join('').slice(0, 12)
}
