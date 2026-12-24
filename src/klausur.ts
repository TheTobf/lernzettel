import { FAECHER, fachAktiv, type Fach } from './faecher'
import type { Zustand } from './speicher'
import { tageBis } from './woche'

type Termine = Pick<Zustand, 'klausur' | 'geschrieben'>

/** Klausurtermin: eigener Eintrag vor der Voreinstellung aus faecher.ts */
export function klausurDatum(fach: Fach, z: Termine): string | undefined {
  return z.klausur[fach.id] ?? fach.klausur?.datum
}

/** Von Hand gesetzt > eigener Termin vorbei > Voreinstellung vorbei (oder am selben Tag als geschrieben gemeldet) */
export function istGeschrieben(fach: Fach, z: Termine, heute: Date): boolean {
  const vonHand = z.geschrieben[fach.id]
  if (vonHand !== undefined) return vonHand
  const eigen = z.klausur[fach.id]
  if (eigen) return tageBis(heute, eigen) < 0
  if (!fach.klausur) return false
  const tage = tageBis(heute, fach.klausur.datum)
  return tage < 0 || (tage === 0 && fach.klausur.geschrieben === true)
}

/** Fächer, für die noch gelernt wird – das mit der nächsten Klausur zuerst */
export function laufendeFaecher(z: Termine, heute: Date): Fach[] {
  const datum = (f: Fach) => klausurDatum(f, z) ?? '9999'
  return FAECHER.filter((f) => fachAktiv(f, heute) && !istGeschrieben(f, z, heute)).sort((a, b) => datum(a).localeCompare(datum(b)))
}

export function geschaffteFaecher(z: Termine, heute: Date): Fach[] {
  return FAECHER.filter((f) => istGeschrieben(f, z, heute))
}
