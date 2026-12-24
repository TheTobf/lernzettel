import type { ReactNode } from 'react'
import Icon from './Icon'

interface Props {
  titel: ReactNode
  zurueck?: string
  rechts?: ReactNode
}

/** Klebende Kopfzeile mit Zurück-Pfeil */
export default function Kopf({ titel, zurueck, rechts }: Props) {
  return (
    <header className="sicher-oben sticky top-0 z-20 bg-grund/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-2">
        {zurueck && (
          <a href={zurueck} className="grid size-11 shrink-0 place-items-center rounded-lg text-2xl text-fach" aria-label="Zurück">
            <Icon name="zurueck" />
          </a>
        )}
        <div className={`min-w-0 flex-1 truncate text-lg font-bold ${zurueck ? '' : 'px-2'}`}>{titel}</div>
        {rechts}
      </div>
    </header>
  )
}
