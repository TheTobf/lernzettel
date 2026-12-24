// Gesetzliche Feiertage aller 16 Bundesländer, berechnet (keine Liste, die irgendwann endet).
// Stand der Regeln: Dezember 2026.

import { datumAus, jahrVon, plusTage, wochentag, type Datum } from './datum.ts'

export const LAENDER = {
  BW: 'Baden-Württemberg', BY: 'Bayern', BE: 'Berlin', BB: 'Brandenburg', HB: 'Bremen', HH: 'Hamburg',
  HE: 'Hessen', MV: 'Mecklenburg-Vorpommern', NI: 'Niedersachsen', NW: 'Nordrhein-Westfalen',
  RP: 'Rheinland-Pfalz', SL: 'Saarland', SN: 'Sachsen', ST: 'Sachsen-Anhalt', SH: 'Schleswig-Holstein', TH: 'Thüringen',
} as const
export type Land = keyof typeof LAENDER
export const istLand = (x: unknown): x is Land => typeof x === 'string' && Object.hasOwn(LAENDER, x)

/** Feiertage, die nur in manchen Orten eines Landes gelten. */
export interface Regional {
  /** Bayern: Mariä Himmelfahrt (gilt in den meisten Gemeinden, darum voreingestellt an) */
  mariae?: boolean
  /** Sachsen und Thüringen: Fronleichnam in einigen katholischen Gemeinden */
  fronleichnam?: boolean
  /** Bayern: Friedensfest nur in der Stadt Augsburg */
  friedensfest?: boolean
}

export interface Feiertag {
  name: string
  /** kurze Form für enge Felder */
  kurz: string
}

/** Ostersonntag nach dem gregorianischen Kalender (Meeus/Jones/Butcher). */
export function ostersonntag(jahr: number): Datum {
  const a = jahr % 19
  const b = Math.floor(jahr / 100)
  const c = jahr % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const rest = h + l - 7 * m + 114
  return datumAus(jahr, Math.floor(rest / 31), (rest % 31) + 1)
}

/** Buß- und Bettag: der Mittwoch vor dem 23. November. */
function bussUndBettag(jahr: number): Datum {
  const d = datumAus(jahr, 11, 22)
  return plusTage(d, -((wochentag(d) - 2 + 7) % 7))
}

const in_ = (...laender: Land[]) => (l: Land) => laender.includes(l)
const ueberall = () => true

function regeln(jahr: number, r: Regional): [Datum, string, string, (l: Land) => boolean][] {
  const ostern = ostersonntag(jahr)
  const nachOstern = (n: number) => plusTage(ostern, n)
  return [
    [datumAus(jahr, 1, 1), 'Neujahr', 'Neujahr', ueberall],
    [datumAus(jahr, 1, 6), 'Heilige Drei Könige', 'Dreikönig', in_('BW', 'BY', 'ST')],
    [datumAus(jahr, 3, 8), 'Internationaler Frauentag', 'Frauentag', (l) => (l === 'BE' && jahr >= 2019) || (l === 'MV' && jahr >= 2023)],
    [nachOstern(-2), 'Karfreitag', 'Karfreitag', ueberall],
    [ostern, 'Ostersonntag', 'Ostern', in_('BB')],
    [nachOstern(1), 'Ostermontag', 'Ostern', ueberall],
    [datumAus(jahr, 5, 1), 'Tag der Arbeit', '1. Mai', ueberall],
    [nachOstern(39), 'Christi Himmelfahrt', 'Himmelf.', ueberall],
    [nachOstern(49), 'Pfingstsonntag', 'Pfingsten', in_('BB')],
    [nachOstern(50), 'Pfingstmontag', 'Pfingsten', ueberall],
    [nachOstern(60), 'Fronleichnam', 'Fronleich.', (l) => in_('BW', 'BY', 'HE', 'NW', 'RP', 'SL')(l) || (in_('SN', 'TH')(l) && r.fronleichnam === true)],
    // einmalig: 75. Jahrestag des Volksaufstands, nur Berlin
    ...(jahr === 2028 ? [[datumAus(2028, 6, 17), '75 Jahre 17. Juni 1953', '17. Juni', in_('BE')] as [Datum, string, string, (l: Land) => boolean]] : []),
    [datumAus(jahr, 8, 8), 'Augsburger Friedensfest', 'Friedensf.', (l) => l === 'BY' && r.friedensfest === true],
    [datumAus(jahr, 8, 15), 'Mariä Himmelfahrt', 'Mariä H.', (l) => l === 'SL' || (l === 'BY' && r.mariae !== false)],
    [datumAus(jahr, 9, 20), 'Weltkindertag', 'Kindertag', (l) => l === 'TH' && jahr >= 2019],
    [datumAus(jahr, 10, 3), 'Tag der Deutschen Einheit', 'Einheit', ueberall],
    [datumAus(jahr, 10, 31), 'Reformationstag', 'Reform.', (l) => in_('BB', 'MV', 'SN', 'ST', 'TH')(l) || (in_('HB', 'HH', 'NI', 'SH')(l) && jahr >= 2018)],
    [datumAus(jahr, 11, 1), 'Allerheiligen', 'Allerheil.', in_('BW', 'BY', 'NW', 'RP', 'SL')],
    [bussUndBettag(jahr), 'Buß- und Bettag', 'Bußtag', in_('SN')],
    [datumAus(jahr, 12, 25), '1. Weihnachtstag', 'Weihn.', ueberall],
    [datumAus(jahr, 12, 26), '2. Weihnachtstag', 'Weihn.', ueberall],
  ]
}

const speicher = new Map<string, Map<Datum, Feiertag>>()

export function feiertageImJahr(jahr: number, land: Land, regional: Regional = {}): Map<Datum, Feiertag> {
  const schluessel = `${jahr}${land}${regional.mariae === false ? 'm' : ''}${regional.fronleichnam ? 'f' : ''}${regional.friedensfest ? 'a' : ''}`
  let liste = speicher.get(schluessel)
  if (!liste) {
    liste = new Map()
    for (const [datum, name, kurz, gilt] of regeln(jahr, regional)) {
      if (!gilt(land)) continue
      const schon = liste.get(datum) // z. B. 2008: Himmelfahrt am 1. Mai
      liste.set(datum, schon ? { name: `${schon.name}, ${name}`, kurz: schon.kurz } : { name, kurz })
    }
    speicher.set(schluessel, liste)
  }
  return liste
}

export type FeiertagSuche = (d: Datum) => Feiertag | undefined

export function feiertagSuche(land: Land, regional: Regional = {}): FeiertagSuche {
  return (d) => feiertageImJahr(jahrVon(d), land, regional).get(d)
}
