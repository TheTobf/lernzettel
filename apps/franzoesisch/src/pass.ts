import { MINOU, SAISONS, STUFEN_PRO_SAISON, XP_PRO_STUFE, type Belohnung, type Saison } from './content/pass'
import { DAY, startOfDay } from './tag'
import type { Profile } from './types'

/** Saison nach Kalendermonat. Die vier Saisons kommen jedes Jahr wieder, der Stand jeder Saison bleibt erhalten. */
export function aktuelleSaison(now = Date.now()): Saison {
  const monat = new Date(startOfDay(now)).getMonth() + 1
  return SAISONS.find((s) => s.monate.includes(monat))!
}

/** Tage bis zum letzten Tag der Saison (0 = heute ist der letzte). */
export function tageBisEnde(s: Saison, now = Date.now()) {
  const h = new Date(startOfDay(now))
  const letzter = s.monate[2]
  const jahr = h.getFullYear() + (h.getMonth() + 1 > letzter ? 1 : 0)
  return Math.max(0, Math.round((new Date(jahr, letzter, 0).getTime() - new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime()) / DAY))
}

/** Stufe (0–25) und Fortschritt innerhalb der Stufe aus den Saison-XP. */
export function stufeAus(xp: number) {
  const stufe = Math.min(STUFEN_PRO_SAISON, Math.floor(xp / XP_PRO_STUFE))
  const rest = stufe >= STUFEN_PRO_SAISON ? XP_PRO_STUFE : xp - stufe * XP_PRO_STUFE
  return { stufe, rest, ratio: rest / XP_PRO_STUFE, fertig: stufe >= STUFEN_PRO_SAISON }
}

/** Alle Belohnungen, die das Profil besitzt (aus den XP der jeweiligen Saison abgeleitet). */
export function besitz(p: Pick<Profile, 'seasonXp'>): Belohnung[] {
  const out: Belohnung[] = [MINOU]
  for (const s of SAISONS) out.push(...s.stufen.slice(0, stufeAus(p.seasonXp?.[s.id] ?? 0).stufe))
  return out
}

export const besitztId = (p: Pick<Profile, 'seasonXp'>, id: string) => besitz(p).some((b) => b.id === id)

export function gluecksbringerDa(p: Pick<Profile, 'seasonXp' | 'gluecksbringerWeg'>) {
  return Math.max(0, besitz(p).filter((b) => b.art === 'gluecksbringer').length - (p.gluecksbringerWeg ?? 0))
}

/** Neu erreichte Belohnungen beim Wechsel von xpAlt → xpNeu in einer Saison. */
export const neueBelohnungen = (s: Saison, xpAlt: number, xpNeu: number) => s.stufen.slice(stufeAus(xpAlt).stufe, stufeAus(xpNeu).stufe)
