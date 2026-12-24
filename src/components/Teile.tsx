import type { ReactNode } from 'react'
import type { Fach } from '../faecher'
import type { IconName } from '../icons'
import { fachStil } from './fach'
import Icon from './Icon'

/** Überschrift eines Abschnitts auf einer Seite */
export function Titel({ children, rechts, id }: { children: ReactNode; rechts?: ReactNode; id?: string }) {
  return (
    <div className="mt-8 mb-2 flex items-end justify-between gap-3">
      <h2 id={id} className="text-xl leading-tight font-extrabold">
        {children}
      </h2>
      {rechts}
    </div>
  )
}

/** Kleine Karteikarte mit Symbol in der Farbe des Fachs */
export function Kaertchen({ icon, fach, erledigt }: { icon: IconName; fach?: Fach; erledigt?: boolean }) {
  const s = fachStil(fach, `grid size-11 shrink-0 place-items-center rounded-lg rounded-tl-sm text-xl ${erledigt ? 'bg-transparent text-gruen' : 'bg-karton text-fach'}`)
  return (
    <span {...s}>
      <Icon name={erledigt ? 'loesung' : icon} label={erledigt ? 'Erledigt' : undefined} />
    </span>
  )
}

interface ZeileProps {
  href?: string
  onClick?: () => void
  links?: ReactNode
  titel: ReactNode
  text?: ReactNode
  rechts?: ReactNode
  erledigt?: boolean
}

/** Antippbare Zeile in einer Liste */
export function Zeile({ href, onClick, links, titel, text, rechts, erledigt }: ZeileProps) {
  const inhalt = (
    <>
      {links}
      <span className="min-w-0 flex-1">
        <span className={`block leading-snug font-bold ${erledigt ? 'text-weich' : ''}`}>{titel}</span>
        {text && <span className="mt-0.5 block text-[0.95rem] leading-snug text-weich">{text}</span>}
      </span>
      {rechts ?? <Icon name="weiter" className="text-weich" />}
    </>
  )
  const klasse = 'flex min-h-14 w-full items-center gap-3 rounded-lg py-3 text-left active:bg-blatt-2'
  return href ? (
    <a href={href} className={klasse}>
      {inhalt}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={klasse}>
      {inhalt}
    </button>
  )
}

export type SegmentStand = 'offen' | 'gelesen' | 'sitzt'

/** Ein Strich je Lernzettel: leer, gelesen oder gelesen und Test bestanden */
export function Segmente({ staende }: { staende: SegmentStand[] }) {
  const gelesen = staende.filter((s) => s !== 'offen').length
  const sitzt = staende.filter((s) => s === 'sitzt').length
  return (
    <span className="flex gap-[3px]" role="img" aria-label={`${gelesen} von ${staende.length} Lernzetteln gelesen, bei ${sitzt} ist der Test bestanden`}>
      {staende.map((s, i) => (
        <span key={i} className={`h-2 min-w-0 flex-1 rounded-[2px] ${s === 'sitzt' ? 'bg-fach' : s === 'gelesen' ? 'bg-fach/45' : 'bg-tinte/14'}`} />
      ))}
    </span>
  )
}

/** Umschalter mit wenigen, gleich breiten Möglichkeiten */
export function Umschalter<T extends string>({ wert, wahl, setze, label }: { wert: T; wahl: { wert: T; text: ReactNode }[]; setze: (w: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-tinte/8 p-1">
      {wahl.map((w) => (
        <button
          key={w.wert}
          type="button"
          role="radio"
          aria-checked={w.wert === wert}
          onClick={() => setze(w.wert)}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-md px-2 text-[0.95rem] leading-tight font-semibold ${w.wert === wert ? 'bg-blatt text-tinte shadow-sm dark:bg-tinte/20' : 'text-weich'}`}
        >
          {w.text}
        </button>
      ))}
    </div>
  )
}

export function Leer({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-blatt/60 p-4 text-weich">{children}</p>
}
