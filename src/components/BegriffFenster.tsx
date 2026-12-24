import { useMemo } from 'react'
import { schliesseBegriff, useBegriffAnzeige } from '../begriffAnzeige'
import { fachById } from '../faecher'
import { rendere } from '../markdown'
import { pfad } from '../router'
import BodenFenster from './BodenFenster'
import { fachStil } from './fach'
import Markdown from './Markdown'

/** Fenster von unten mit der Erklärung eines Fachbegriffs */
export default function BegriffFenster() {
  const anzeige = useBegriffAnzeige()
  const html = useMemo(() => (anzeige ? rendere(anzeige.begriff.erklaerung).html : ''), [anzeige])
  if (!anzeige) return null
  const { begriff, liste } = anzeige
  return (
    <div {...fachStil(fachById(begriff.fach))}>
      <BodenFenster
        titel={begriff.begriff}
        schliessen={schliesseBegriff}
        unten={
          <>
            <a href={pfad.begriffe(begriff.fach)} className="knopf knopf-rand flex-1">
              Alle Begriffe
            </a>
            <button type="button" onClick={schliesseBegriff} className="knopf knopf-voll flex-1">
              Verstanden
            </button>
          </>
        }
      >
        {begriff.formen.length > 0 && <p className="mb-2 text-weich">auch: {begriff.formen.join(', ')}</p>}
        <Markdown key={begriff.id} html={html} begriffe={liste} ausser={begriff.id} />
        {begriff.quelle && <p className="mt-3 text-[0.95rem] text-weich">Aus dem Lernzettel „{begriff.quelle}“</p>}
      </BodenFenster>
    </div>
  )
}
