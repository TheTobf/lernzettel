import { useMemo, useState } from 'react'
import { zeigeBegriff } from '../begriffAnzeige'
import { fachStil } from '../components/fach'
import Icon from '../components/Icon'
import Kopf from '../components/Kopf'
import { Zeile } from '../components/Teile'
import { fachById } from '../faecher'
import { useBegriffe } from '../inhalte'
import { rendereInline } from '../markdown'
import { pfad } from '../router'

/** Alle Fachbegriffe eines Fachs, A–Z mit Suche */
export default function Begriffe({ fach: fachId }: { fach: string }) {
  const fach = fachById(fachId)
  const begriffe = useBegriffe(fach?.id)
  const [frage, setFrage] = useState('')
  // Vorschau: erster Absatz der Erklärung, mit Formeln
  const vorschau = useMemo(() => new Map(begriffe.map((b) => [b.id, rendereInline(b.erklaerung.split(/\n\s*\n/)[0])])), [begriffe])

  const gruppen = useMemo(() => {
    const q = frage.trim().toLowerCase()
    const treffer = q ? begriffe.filter((b) => [b.begriff, ...b.formen, b.erklaerung].some((t) => t.toLowerCase().includes(q))) : begriffe
    const map = new Map<string, typeof begriffe>()
    for (const b of treffer) {
      const buchstabe = b.begriff.charAt(0).toUpperCase().replace('Ä', 'A').replace('Ö', 'O').replace('Ü', 'U')
      map.set(buchstabe, [...(map.get(buchstabe) ?? []), b])
    }
    return [...map.entries()]
  }, [begriffe, frage])

  if (!fach) return <div className="p-6">Dieses Fach gibt es nicht.</div>

  return (
    <div {...fachStil(fach, 'pb-32 lg:pb-12')}>
      <Kopf titel="Fachbegriffe" zurueck={pfad.fach(fach.id)} />
      <div className="mx-auto max-w-2xl px-4">
        <span className="reiter mt-1 text-lg">{fach.name}</span>
        <div className="karte p-4">
          <p className="mb-3 leading-snug">{begriffe.length} Begriffe, einfach erklärt. In den Lernzetteln sind sie gepunktet unterstrichen, Antippen zeigt die Erklärung.</p>
          <label className="relative block">
            <Icon name="suche" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xl text-weich" />
            <input type="search" value={frage} onChange={(e) => setFrage(e.target.value)} placeholder="Begriff suchen" aria-label="Begriff suchen" className="feld pl-11" autoComplete="off" />
          </label>
        </div>
        {gruppen.length === 0 && <p className="mt-6 text-weich">{begriffe.length ? 'Nichts gefunden.' : 'Noch keine Fachbegriffe.'}</p>}
        {gruppen.map(([buchstabe, liste]) => (
          <section key={buchstabe} className="mt-6">
            <h2 className="font-schrift text-xl text-fach">{buchstabe}</h2>
            <div className="trenner">
              {liste.map((b) => (
                <Zeile
                  key={b.id}
                  onClick={() => zeigeBegriff(b, begriffe)}
                  titel={b.begriff}
                  text={<span className="zettel line-clamp-1 !text-[1em] !leading-snug !text-weich" dangerouslySetInnerHTML={{ __html: vorschau.get(b.id) ?? '' }} />}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
