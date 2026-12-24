import { kaesten } from './markdown'
import type { Zettel } from './zettel'

/** Kästen, die auf „Alles Wichtige“ gesammelt werden */
export type WichtigArt = 'MERKE' | 'DEFINITION' | 'FORMEL'
const ARTEN: WichtigArt[] = ['MERKE', 'DEFINITION', 'FORMEL']

export interface WichtigerKasten {
  art: WichtigArt
  /** Sprungmarke im Lernzettel: kasten-<nr> */
  nr: number
  /** nur dieser Kasten als Markdown */
  md: string
}

/** Alle Merke-, Definitions- und Formel-Kästen je Lernzettel, in Lese-Reihenfolge */
export function sammleWichtiges(zettel: Zettel[]): { zettel: Zettel; kaesten: WichtigerKasten[] }[] {
  return zettel
    .filter((z) => z.typ !== 'blatt')
    .map((z) => ({
      zettel: z,
      kaesten: kaesten(z.inhalt)
        .filter((k): k is typeof k & { art: WichtigArt } => ARTEN.includes(k.art as WichtigArt))
        .map((k) => ({ art: k.art, nr: k.nr, md: `> [!${k.art}] ${k.titel}\n${k.koerper.replace(/\n$/, '').split('\n').map((l) => `> ${l}`).join('\n')}` })),
    }))
    .filter((g) => g.kaesten.length)
}
