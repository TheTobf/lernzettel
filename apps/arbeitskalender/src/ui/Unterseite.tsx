import type { ReactNode } from 'react'
import { Symbol } from './Symbol.tsx'
import { zurueck } from './weg.ts'

export function Unterseite({ titel, children, hoch = '/mehr', klasse = 'schmal' }: { titel: string; children: ReactNode; hoch?: string; klasse?: string }) {
  return (
    <div className={`seite ${klasse}`}>
      <header className="seitenkopf ganz">
        <button className="rundknopf" onClick={() => zurueck(hoch)} aria-label="Zurück"><Symbol name="links" /></button>
        <h1>{titel}</h1>
      </header>
      {children}
    </div>
  )
}
