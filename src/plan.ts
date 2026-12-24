import { plusTage, tageZwischen, wochentag } from './woche'
import { gliedereFach, type Zettel } from './zettel'

/**
 * Lernplan: verteilt die Lernzettel eines Fachs gleichmäßig auf die Lerntage bis zur Klausur. Die letzten Tage bleiben
 * frei zum Wiederholen. Der Plan wird nie gespeichert, sondern aus Starttag, freien Tagen und dem Lernstand berechnet –
 * neue Lernzettel sind deshalb automatisch dabei.
 */
export interface PlanEinstellung {
  /** Tag, an dem der Plan (neu) begonnen wurde, JJJJ-MM-TT */
  start: string
  /** freie Wochentage, 0 = Sonntag … 6 = Samstag */
  wochentage: number[]
  /** einzelne freie Tage, JJJJ-MM-TT */
  tage: string[]
}

export function istFrei(tag: string, e: PlanEinstellung): boolean {
  return e.wochentage.includes(wochentag(tag)) || e.tage.includes(tag)
}

/** Alle Lerntage von `von` bis zum Tag vor der Klausur. Sind alle frei, zählen alle Tage. */
export function lerntage(von: string, klausur: string, e: PlanEinstellung): string[] {
  const alle = Array.from({ length: Math.max(0, tageZwischen(von, klausur)) }, (_, i) => plusTage(von, i))
  const offen = alle.filter((t) => !istFrei(t, e))
  return offen.length ? offen : alle
}

/** Verteilt `anzahl` Lernzettel; `wiederholenAb` ist der erste Tag, der zum Wiederholen frei bleibt. */
export function verteile(anzahl: number, tage: string[]): { termine: string[]; wiederholenAb?: string } {
  if (!tage.length) return { termine: [] }
  const wunsch = tage.length >= 10 ? Math.round(tage.length * 0.2) : tage.length >= 4 ? 1 : 0
  const puffer = Math.max(0, Math.min(wunsch, tage.length - Math.ceil(anzahl / 2)))
  const zumLernen = tage.length - puffer
  return {
    termine: Array.from({ length: anzahl }, (_, i) => tage[Math.floor((i * zumLernen) / anzahl)]),
    wiederholenAb: puffer ? tage[zumLernen] : undefined,
  }
}

/** Lernzettel, die in den Plan gehören: erst Übungen, dann Ergänzungen, zum Schluss der Klausur-Lernzettel */
export function planZettel(alle: Zettel[], fach: string): Zettel[] {
  const g = gliedereFach(alle, fach)
  return [...g.uebungen.flatMap((u) => u.zettel.filter((z) => z.typ === 'uebung')), ...g.extra, ...g.klausur].filter((z) => z.imPlan !== false)
}

export interface PlanStand {
  /** noch offene Lernzettel mit ihrem Tag */
  offen: { zettel: Zettel; datum: string }[]
  fertig: number
  gesamt: number
  /** Lerntage Rückstand gegenüber dem ursprünglichen Plan (0 = im Plan) */
  hinterher: number
  /** Lernzettel, die früher als geplant geschafft sind */
  voraus: number
  heuteFrei: boolean
  /** verbleibende Lerntage ab heute */
  lerntage: string[]
  wiederholenAb?: string
}

export function berechnePlan(
  zettel: Zettel[],
  istFertig: (id: string) => boolean,
  heuteFertig: number,
  e: PlanEinstellung,
  klausur: string,
  heute: string,
): PlanStand {
  const offene = zettel.filter((z) => !istFertig(z.id))
  const fertig = zettel.length - offene.length
  const soll = verteile(zettel.length, lerntage(e.start, klausur, e))
  const rest = lerntage(heute, klausur, e)
  const basis = { fertig, gesamt: zettel.length, heuteFrei: istFrei(heute, e), lerntage: rest }
  const dran = soll.termine[fertig]
  if (offene.length && dran !== undefined && dran < heute) {
    // Rückstand: Offenes ab heute neu verteilen. Heute schon Geschafftes zählt für den heutigen Tag mit.
    const neu = verteile(offene.length + heuteFertig, rest)
    return {
      ...basis,
      offen: offene.map((z, i) => ({ zettel: z, datum: neu.termine[i + heuteFertig] ?? heute })),
      hinterher: Math.max(1, lerntage(dran, heute, e).length),
      voraus: 0,
      wiederholenAb: neu.wiederholenAb,
    }
  }
  return {
    ...basis,
    offen: offene.map((z, i) => ({ zettel: z, datum: soll.termine[fertig + i] ?? heute })),
    hinterher: 0,
    voraus: soll.termine.slice(0, fertig).filter((t) => t > heute).length,
    wiederholenAb: soll.wiederholenAb,
  }
}

export function planText(p: PlanStand): string {
  if (!p.offen.length) return 'Alle Lernzettel geschafft'
  if (p.hinterher) return `${p.hinterher} ${p.hinterher === 1 ? 'Tag' : 'Tage'} hinterher`
  if (p.voraus) return `Im Plan, ${p.voraus} Lernzettel voraus`
  return 'Im Plan'
}
