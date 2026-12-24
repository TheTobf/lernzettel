import { fachById } from '../faecher'
import { BESTANDEN, leseFragen } from '../fragen'
import { pfad } from '../router'
import { istGelesen, setzeGelesen, useZustand, type Zustand } from '../speicher'
import { wochenKey } from '../woche'
import { lesezeit, platz, type Zettel } from '../zettel'
import Icon from './Icon'
import type { SegmentStand } from './Teile'

/** Gelesen = irgendwann durchgearbeitet; sitzt = dazu der Test mit mindestens 75 % (oder es gibt keinen) */
export function segmentStand(z: Zustand, zettel: Zettel): SegmentStand {
  if (!z.gelesen[zettel.id]?.length) return 'offen'
  return (z.tests[zettel.id]?.beste ?? 0) >= BESTANDEN || !leseFragen(zettel.inhalt).fragen.length ? 'sitzt' : 'gelesen'
}

interface Props {
  zettel: Zettel
  /** Häkchen-Kreis zum direkten Abhaken für diese Woche */
  abhaken?: boolean
  /** eigene Zeile unter dem Titel statt der Kurzbeschreibung */
  text?: string
  /** Fach und Platz über dem Titel */
  mitPlatz?: boolean
}

export default function ZettelZeile({ zettel, abhaken, text, mitPlatz }: Props) {
  const z = useZustand()
  const woche = wochenKey(new Date())
  const fertig = istGelesen(z, zettel.id, woche)
  const stand = segmentStand(z, zettel)
  const test = z.tests[zettel.id]

  return (
    <div className="flex items-stretch gap-2">
      {abhaken ? (
        <button
          type="button"
          onClick={() => setzeGelesen(zettel.id, woche, !fertig)}
          className="grid w-11 shrink-0 place-items-center"
          aria-pressed={fertig}
          aria-label={`„${zettel.titel}“ diese Woche durchgearbeitet`}
        >
          <span className={`grid size-7 place-items-center rounded-full border-2 text-base ${fertig ? 'border-gruen bg-gruen text-auf' : 'border-weich text-transparent'}`}>
            <Icon name="haken" />
          </span>
        </button>
      ) : (
        zettel.typ !== 'blatt' && (
          <span
            className={`mt-4 size-4 shrink-0 rounded-[4px] ${stand === 'sitzt' ? 'bg-fach' : stand === 'gelesen' ? 'bg-fach/45' : 'border-2 border-weich/60'}`}
            role="img"
            aria-label={stand === 'sitzt' ? 'Gelesen, Test bestanden' : stand === 'gelesen' ? 'Gelesen' : 'Noch nicht gelesen'}
          />
        )
      )}
      <a href={pfad.zettel(zettel.id)} className="flex min-h-14 min-w-0 flex-1 items-center gap-2 rounded-lg py-3 active:bg-blatt-2">
        <span className="min-w-0 flex-1">
          {mitPlatz && (
            <span className="block text-sm font-semibold text-fach">
              {fachById(zettel.fach)?.kurz}, {platz(zettel)}
            </span>
          )}
          <span className={`block leading-snug font-bold ${abhaken && fertig ? 'text-weich' : ''}`}>{zettel.titel}</span>
          <span className="mt-0.5 block text-[0.95rem] leading-snug text-weich">
            {text ?? `etwa ${lesezeit(zettel)} Min.${test ? `, Test ${Math.round(test.beste * 100)} %` : ''}${zettel.lokal ? ', nur auf diesem Gerät' : ''}`}
          </span>
        </span>
        <Icon name="weiter" className="text-weich" />
      </a>
    </div>
  )
}
