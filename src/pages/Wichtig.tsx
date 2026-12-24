import { useEffect, useMemo, useState } from 'react'
import type { Begriff } from '../begriffe'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import Kopf from '../components/Kopf'
import Markdown from '../components/Markdown'
import { Leer, Umschalter } from '../components/Teile'
import { fachById } from '../faecher'
import { useAlleZettel, useBegriffe } from '../inhalte'
import { rendere } from '../markdown'
import { pfad } from '../router'
import { useZustand } from '../speicher'
import { sammleWichtiges, type WichtigArt, type WichtigerKasten } from '../wichtig'
import { platz, reihenfolge, type Zettel } from '../zettel'

type Filter = 'ALLES' | WichtigArt
let letzterFilter: Filter = 'ALLES'

/** Alle Merksätze, Definitionen und Formeln eines Fachs auf einer Seite – zum Überfliegen vor der Klausur */
export default function Wichtig({ fach: id }: { fach: string }) {
  const fach = fachById(id)
  const alle = useAlleZettel()
  const z = useZustand()
  const begriffe = useBegriffe(fach?.id)
  const [filter, setFilterRoh] = useState<Filter>(letzterFilter)
  const gruppen = useMemo(() => sammleWichtiges(reihenfolge(alle, id)), [alle, id])
  const sichtbar = gruppen.map((g) => ({ ...g, kaesten: g.kaesten.filter((k) => filter === 'ALLES' || k.art === filter) })).filter((g) => g.kaesten.length)
  const [anzahl, setAnzahl] = useState(2)

  function setFilter(f: Filter) {
    letzterFilter = f
    setFilterRoh(f)
  }

  // Viele Formeln auf einmal würden das Öffnen verzögern: erst die ersten beiden Lernzettel, dann nach und nach der Rest
  useEffect(() => {
    if (anzahl >= gruppen.length) return
    const t = setTimeout(() => setAnzahl((n) => n + 2), 40)
    return () => clearTimeout(t)
  }, [anzahl, gruppen.length])

  if (!fach) return <div className="p-6">Dieses Fach gibt es nicht.</div>

  return (
    <div {...fachStil(fach, 'pb-32 lg:pb-12', { '--zettel-schrift': z.schrift })}>
      <Kopf titel="Alles Wichtige" zurueck={pfad.fach(fach.id)} />
      <div className="mx-auto max-w-2xl px-4">
        <span className="reiter mt-1 text-lg">{fach.name}</span>
        <div className="karte p-4">
          <p className="mb-3 leading-snug">Alle Merksätze, Definitionen und Formeln aus {gruppen.length} Lernzetteln.</p>
          <Umschalter
            label="Was gezeigt wird"
            wert={filter}
            setze={setFilter}
            wahl={[
              { wert: 'ALLES', text: 'Alles' },
              { wert: 'MERKE', text: 'Merksätze' },
              { wert: 'DEFINITION', text: 'Begriffe' },
              { wert: 'FORMEL', text: 'Formeln' },
            ]}
          />
        </div>
        {!sichtbar.length && (
          <div className="mt-6">
            <Leer>Dazu gibt es in diesem Fach noch nichts.</Leer>
          </div>
        )}
        {sichtbar.slice(0, anzahl).map((g) => (
          <section key={g.zettel.id} className="mt-8">
            <h2 className="leading-snug">
              <span className="block text-[0.95rem] text-weich">{platz(g.zettel)}</span>
              <a href={pfad.zettel(g.zettel.id)} className="text-xl font-extrabold">
                {g.zettel.titel}
              </a>
            </h2>
            {g.kaesten.map((k) => (
              <Kasten key={k.nr} zettel={g.zettel} kasten={k} begriffe={begriffe} />
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}

function Kasten({ zettel, kasten, begriffe }: { zettel: Zettel; kasten: WichtigerKasten; begriffe: Begriff[] }) {
  // Die Sprungmarke gehört zum Lernzettel und wäre hier mehrfach vorhanden
  const html = useMemo(() => rendere(kasten.md).html.replace(/ id="kasten-\d+"/, ''), [kasten.md])
  return (
    <div className="relative [&_.callout-titel]:pr-9 [&_.callout]:my-3">
      <Markdown html={html} begriffe={begriffe} />
      <a href={pfad.zettel(zettel.id, { marke: `kasten-${kasten.nr}` })} className="absolute top-0 right-0 grid size-11 place-items-center text-lg text-weich" aria-label="Im Lernzettel ansehen">
        <Icon name="lesen" />
      </a>
    </div>
  )
}
