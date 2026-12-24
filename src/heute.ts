import { datumKey, type Fach } from './faecher'
import { falscheFragen, fragenPool } from './fragen'
import type { IconName } from './icons'
import { klausurDatum, laufendeFaecher } from './klausur'
import { kastenStand, type LueckenThema } from './luecken'
import { anzahlAufgaben } from './markdown'
import { berechnePlan, planZettel, type PlanStand } from './plan'
import { pfad } from './router'
import { aufgabenStand, tagesStand, type Zustand } from './speicher'
import { tageZwischen, wochenKey } from './woche'
import { lesezeit, naechsteBlaetter, platz, type Zettel } from './zettel'

/** Ein konkreter Schritt auf der Startseite („Heute dran“) */
export interface Schritt {
  id: string
  fach: Fach
  icon: IconName
  titel: string
  text: string
  href: string
  fertig: boolean
}

/** So viele Sätze zählen als Lückentext-Runde */
const RUNDE = 5

/** Ein Lernzettel ist im Plan geschafft, wenn er seit der Woche des Planstarts durchgearbeitet wurde. */
export function planFuer(fach: Fach, alle: Zettel[], z: Zustand, heute: Date): PlanStand | undefined {
  const e = z.plan[fach.id]
  const klausur = klausurDatum(fach, z)
  const tag = datumKey(heute)
  if (!e || !klausur || klausur <= tag) return undefined
  const [j, m, t] = e.start.split('-').map(Number)
  const abWoche = wochenKey(new Date(j, m - 1, t))
  const zettel = planZettel(alle, fach.id)
  const heuteFertig = zettel.filter((x) => tagesStand(z, tag).zettel.includes(x.id)).length
  return berechnePlan(zettel, (id) => (z.gelesen[id] ?? []).some((w) => w >= abWoche), heuteFertig, e, klausur, tag)
}

function lesen(fach: Fach, zettel: Zettel, fertig: boolean): Schritt {
  return {
    id: `lesen:${zettel.id}`,
    fach,
    icon: 'lesen',
    titel: zettel.titel,
    text: fertig ? `${platz(zettel)}, durchgearbeitet` : `${platz(zettel)}, etwa ${lesezeit(zettel)} Minuten`,
    href: fertig ? pfad.zettel(zettel.id) : pfad.zettel(zettel.id, { weiter: '1' }),
    fertig,
  }
}

/** Welche Lernzettel eines Fachs heute dran sind: laut Plan, sonst der erste, der noch nie durchgearbeitet wurde */
function leseSchritte(fach: Fach, alle: Zettel[], z: Zustand, heute: Date): { schritte: Schritt[]; frei: boolean } {
  const tag = datumKey(heute)
  const imPlan = planZettel(alle, fach.id)
  const geschafft = imPlan.filter((x) => tagesStand(z, tag).zettel.includes(x.id)).map((x) => lesen(fach, x, true))
  const plan = planFuer(fach, alle, z, heute)
  if (plan) return { schritte: [...geschafft, ...plan.offen.filter((o) => o.datum <= tag).map((o) => lesen(fach, o.zettel, false))], frei: plan.heuteFrei }
  if (geschafft.length) return { schritte: geschafft, frei: false }
  const angefangen = z.zuletzt && heute.getTime() - z.zuletzt.zeit < 7 * 86400000 ? imPlan.find((x) => x.id === z.zuletzt!.id && !z.gelesen[x.id]) : undefined
  const naechster = angefangen ?? imPlan.find((x) => !z.gelesen[x.id])
  return { schritte: naechster ? [lesen(fach, naechster, false)] : [], frei: false }
}

/**
 * Ein bis drei konkrete Schritte aus dem Lernstand. Reihenfolge: Übungsblatt für morgen, Lernzettel der nächsten Klausur,
 * geplante Lernzettel der anderen Fächer, falsche Fragen, Lückentexte. Was heute schon geschafft ist, bleibt abgehakt stehen.
 */
export function heuteDran(alle: Zettel[], z: Zustand, luecken: Record<string, { themen: LueckenThema[] }>, heute: Date): Schritt[] {
  const tag = datumKey(heute)
  const protokoll = tagesStand(z, tag)
  const faecher = laufendeFaecher(z, heute)
  const vorn: Schritt[] = []
  const spaeter: Schritt[] = []

  for (const b of naechsteBlaetter(alle, heute, 1)) {
    const fach = faecher.find((f) => f.id === b.fach)
    const anzahl = anzahlAufgaben(b.inhalt)
    const { gerechnet } = aufgabenStand(z, b.id, anzahl)
    const wann = tageZwischen(tag, b.termin!) === 0 ? 'heute' : 'morgen'
    if (fach) vorn.push({ id: b.id, fach, icon: 'aufgabe', titel: `Übungsblatt ${b.uebung} vorrechnen`, text: `Übung ${wann}, ${gerechnet} von ${anzahl} Aufgaben gerechnet`, href: pfad.zettel(b.id), fertig: anzahl > 0 && gerechnet >= anzahl })
  }

  faecher.forEach((fach, i) => {
    const { schritte, frei } = leseSchritte(fach, alle, z, heute)
    if (i === 0 || z.plan[fach.id]) vorn.push(...schritte)
    else spaeter.push(...schritte)
    if (frei) return

    const offen = falscheFragen(fragenPool(alle.filter((x) => x.fach === fach.id)), z.fragen).length
    const wiederholt = protokoll.tests.includes(`falsche:${fach.id}`)
    if (offen || wiederholt) {
      spaeter.push({ id: `falsche:${fach.id}`, fach, icon: 'wiederholen', titel: 'Falsche Fragen wiederholen', text: wiederholt ? (offen ? `heute geübt, ${offen} noch offen` : 'heute geübt, alle richtig') : `${offen} ${offen === 1 ? 'Frage war' : 'Fragen waren'} zuletzt falsch`, href: pfad.falsche(fach.id), fertig: wiederholt })
    }
    const saetze = (luecken[fach.id]?.themen ?? []).flatMap((t) => t.saetze)
    const kasten = kastenStand(saetze, z.luecken, tag)
    const geuebt = protokoll.luecken[fach.id] ?? 0
    if (geuebt >= RUNDE || kasten.faellig || kasten.neu) {
      spaeter.push({ id: `luecken:${fach.id}`, fach, icon: 'luecke', titel: 'Lückentext-Runde', text: geuebt >= RUNDE ? `${geuebt} Sätze geübt` : kasten.faellig ? `10 Sätze, ${kasten.faellig} sind wieder fällig` : '10 Sätze mit Fachbegriffen', href: pfad.luecken(fach.id), fertig: geuebt >= RUNDE })
    }
  })
  return [...vorn, ...spaeter].slice(0, 3)
}
