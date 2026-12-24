// Vorschläge für den ersten Start
import type { Arbeitsweise, Vorlage } from '../kern/modell.ts'

type Vorschlag = Omit<Vorlage, 'id' | 'jobId' | 'reihe'>

export const ABWESEND: Vorschlag[] = [
  { art: 'urlaub', name: 'Urlaub', kuerzel: 'U', farbe: 'wiese', von: null, bis: null, pause: 0 },
  { art: 'krank', name: 'Krank', kuerzel: 'K', farbe: 'rosa', von: null, bis: null, pause: 0 },
  { art: 'frei', name: 'Frei', kuerzel: '–', farbe: 'stein', von: null, bis: null, pause: 0 },
]

const arbeit = (name: string, kuerzel: string, farbe: Vorlage['farbe'], von: number, bis: number, pause: number): Vorschlag => ({ art: 'arbeit', name, kuerzel, farbe, von, bis, pause })

export const VORSCHLAEGE: Record<Arbeitsweise, Vorschlag[]> = {
  schichten: [
    arbeit('Früh', 'F', 'sonne', 6 * 60, 14 * 60, 30),
    arbeit('Spät', 'S', 'koralle', 14 * 60, 22 * 60, 30),
    arbeit('Nacht', 'N', 'nacht', 22 * 60, 6 * 60, 30),
  ],
  fest: [arbeit('Arbeit', 'A', 'himmel', 8 * 60, 16 * 60 + 30, 30)],
  gemischt: [
    arbeit('Kurz', 'K1', 'lagune', 9 * 60, 14 * 60, 0),
    arbeit('Lang', 'L', 'mandarine', 9 * 60, 17 * 60 + 30, 30),
  ],
}
