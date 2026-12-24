import { alsVariablen, farben, WELT_NAMEN } from '../farben/farben.ts'
import { FARBWELTEN, type Modus } from '../kern/modell.ts'
import { aendereEinstellungen, useZustand } from '../daten/speicher.ts'
import { useMedia } from '../ui/haken.ts'
import { Auswahl, stiftStil } from '../ui/teile.tsx'
import { Unterseite } from '../ui/Unterseite.tsx'

export function useDunkel(): boolean {
  const { modus } = useZustand().einstellungen
  const system = useMedia('(prefers-color-scheme: dark)')
  return modus === 'auto' ? system : modus === 'dunkel'
}

export function Weltwahl() {
  const { farbwelt } = useZustand().einstellungen
  const dunkel = useDunkel()
  return (
    <div className="welten" role="group" aria-label="Farbwelt">
      {FARBWELTEN.map((w) => (
        <button key={w} type="button" className="welt" aria-pressed={w === farbwelt} style={alsVariablen(farben(w, dunkel))} onClick={() => aendereEinstellungen({ farbwelt: w })}>
          <span>{WELT_NAMEN[w]}</span>
          <span className="mini" aria-hidden="true">
            <span style={{ ...stiftStil('sonne'), width: '80%' }} /><span style={{ ...stiftStil('koralle'), width: '55%', marginLeft: '20%' }} /><span style={{ ...stiftStil('nacht'), width: '45%' }} />
          </span>
        </button>
      ))}
    </div>
  )
}

export function Aussehen() {
  const { modus } = useZustand().einstellungen
  return (
    <Unterseite titel="Farbe und Aussehen">
      <Weltwahl />
      <section className="bogen">
        <h2>Hell oder dunkel</h2>
        <Auswahl<Modus> name="Hell oder dunkel" wert={modus} setze={(m) => aendereEinstellungen({ modus: m })} werte={[['auto', 'Wie das Gerät'], ['hell', 'Hell'], ['dunkel', 'Dunkel']]} />
        <p className="hinweis">Die Farben deiner Schichten änderst du unter „Mehr“ und „Meine Schichten“.</p>
      </section>
    </Unterseite>
  )
}
