import { useEffect, useLayoutEffect, useState } from 'react'
import { wendeFarbenAn } from './farben/farben.ts'
import { aendereEinstellungen, meldungWeg, rueckgaengig, useZustand } from './daten/speicher.ts'
import { Aussehen, useDunkel } from './seiten/Aussehen.tsx'
import { Ansehen } from './seiten/Ansehen.tsx'
import { Datenschutz, InstallierenSeite, Rechnen } from './seiten/Hilfe.tsx'
import { JobBearbeiten, Jobs } from './seiten/Jobs.tsx'
import { EinstellungenSeite, Mehr, Suche } from './seiten/Mehr.tsx'
import { MusterSeite } from './seiten/Muster.tsx'
import { Plan } from './seiten/Plan.tsx'
import { SchichtBearbeiten, Schichten } from './seiten/Schichten.tsx'
import { SicherungSeite, speichereSicherung } from './seiten/Sicherung.tsx'
import { Start } from './seiten/Start.tsx'
import { Stunden } from './seiten/Stunden.tsx'
import { Teilen } from './seiten/Teilen.tsx'
import { useNeueFassung, uebernimmFassung } from './ui/fassung.ts'
import { geraet, istInstalliert, useInstallAngebot } from './ui/geraet.ts'
import { Symbol } from './ui/Symbol.tsx'
import { geheZu, useWeg } from './ui/weg.ts'

const TAG = 86_400_000

/** Höchstens ein Hinweis auf einmal, jeder lässt sich wegtippen. */
function Hinweis() {
  const z = useZustand()
  // Nur, was beim Öffnen schon da war, zählt: So schiebt sich beim Eintragen nie etwas über das Blatt.
  const [schonDa] = useState(() => z.tage.size)
  const angebot = useInstallAngebot()
  const e = z.einstellungen
  const jetzt = Date.now()
  const gesehen = (x: string) => aendereEinstellungen({ gesehen: [...e.gesehen, x] })
  const geplant = schonDa
  const erste = [...z.tage.values()].reduce((m, t) => Math.min(m, t.geaendert || jetzt), jetzt)
  let inhalt: { text: string; knopf: string; tu: () => void; weg: () => void } | null = null
  if (geraet() === 'iphone' && !istInstalliert() && geplant > 0 && !e.gesehen.includes('iphone')) {
    inhalt = { text: 'Damit nichts verloren geht: Kalender auf den Home-Bildschirm legen.', knopf: 'So geht es', tu: () => geheZu('/mehr/installieren'), weg: () => gesehen('iphone') }
  } else if (angebot && geplant > 2 && !e.gesehen.includes('installieren')) {
    inhalt = { text: 'Als App auf den Startbildschirm?', knopf: 'Installieren', tu: () => { gesehen('installieren'); void angebot.prompt() }, weg: () => gesehen('installieren') }
  } else if (geplant >= 10 && jetzt - erste > 3 * TAG && jetzt - (e.letzteSicherung ?? 0) > 45 * TAG && jetzt - (e.sicherungSpaeter ?? 0) > 14 * TAG) {
    inhalt = { text: e.letzteSicherung ? 'Deine letzte Sicherung ist schon eine Weile her.' : 'Dein Plan liegt nur auf diesem Gerät. Magst du eine Sicherung speichern?', knopf: 'Sichern', tu: () => void speichereSicherung(), weg: () => aendereEinstellungen({ sicherungSpaeter: jetzt }) }
  }
  if (!inhalt) return null
  return (
    <div style={{ padding: '10px 12px 0' }}>
      <div className="kasten hinweiszeile">
        <p>{inhalt.text}</p>
        <button className="knopf klein" onClick={inhalt.tu}>{inhalt.knopf}</button>
        <button className="rundknopf" aria-label="Später" onClick={inhalt.weg}><Symbol name="zu" groesse={20} /></button>
      </div>
    </div>
  )
}

const REITER = [['/', 'plan', 'Plan'], ['/stunden', 'stunden', 'Stunden'], ['/teilen', 'teilen', 'Teilen'], ['/mehr', 'mehr', 'Mehr']] as const

export function App() {
  const z = useZustand()
  const weg = useWeg()
  const dunkel = useDunkel()
  const neu = useNeueFassung()
  const [a, b, c] = weg
  useLayoutEffect(() => wendeFarbenAn(z.einstellungen.farbwelt, dunkel), [z.einstellungen.farbwelt, dunkel])
  const ort = a === 'tag' ? '' : weg.join('/')
  useEffect(() => { window.scrollTo(0, 0) }, [ort])
  useEffect(() => {
    if (!z.meldung) return
    const t = setTimeout(meldungWeg, z.meldung.rueckgaengig ? 7000 : 4000)
    return () => clearTimeout(t)
  }, [z.meldung])

  if (!z.geladen) return null
  const eigen = z.jobs.length > 0
  const gast = !eigen && z.plaene.length > 0 && a !== 'start'
  const hauptseite = !a || a === 'tag'

  const seite = () => {
    if (a === 'p' && b) return <Ansehen key={b} inhalt={b} />
    if (gast) return (
      <div className="haupt breit">
        <Plan tag={undefined} />
        <div style={{ padding: '14px 12px 30px' }}><button className="knopf voll" onClick={() => geheZu('/start')}>Eigenen Kalender anlegen</button></div>
      </div>
    )
    if (!eigen) return <Start />
    const inhalt = a === 'stunden' ? <Stunden />
      : a === 'teilen' ? <Teilen />
        : a === 'suche' ? <Suche />
          : a === 'muster' ? <MusterSeite />
            : a === 'mehr' ? (
              b === 'schichten' ? (c ? <SchichtBearbeiten key={c} id={c} /> : <Schichten />)
                : b === 'jobs' ? (c ? <JobBearbeiten key={c} id={c} /> : <Jobs />)
                  : b === 'aussehen' ? <Aussehen />
                    : b === 'einstellungen' ? <EinstellungenSeite />
                      : b === 'sicherung' ? <SicherungSeite />
                        : b === 'installieren' ? <InstallierenSeite />
                          : b === 'rechnen' ? <Rechnen />
                            : b === 'daten' ? <Datenschutz /> : <Mehr />
            ) : <Plan tag={a === 'tag' ? b : undefined} />
    const aktiv = hauptseite || a === 'muster' || a === 'suche' ? '/' : `/${a}`
    return (
      <div className="app">
        <nav className="nav" aria-label="Hauptmenü">
          {REITER.map(([ziel, s, t]) => (
            <a key={ziel} href={`#${ziel}`} aria-current={aktiv === ziel ? 'page' : undefined} onClick={(e) => { e.preventDefault(); geheZu(ziel, { ersetzen: !hauptseite && ziel !== '/' && weg.length === 1 }) }}><Symbol name={s} />{t}</a>
          ))}
        </nav>
        <main className={`haupt${hauptseite ? ' breit' : ''}`}>
          {hauptseite ? <Hinweis /> : null}
          {inhalt}
        </main>
      </div>
    )
  }
  return (
    <>
      {z.fehler ? <div className="warnung" role="alert">{z.fehler}</div> : null}
      {seite()}
      {neu && !z.meldung ? <div className={`meldung${hauptseite ? ' ueber-stiften' : ''}`} role="status"><span>Eine neue Fassung ist da.</span><button onClick={uebernimmFassung}>Neu laden</button></div> : null}
      {z.meldung ? (
        <div className={`meldung${hauptseite && eigen ? ' ueber-stiften' : ''}`} role="status" key={z.meldung.nr}>
          <span>{z.meldung.text}</span>
          {z.meldung.rueckgaengig ? <button onClick={rueckgaengig}>Rückgängig</button> : <button onClick={meldungWeg} aria-label="Meldung schließen"><Symbol name="zu" groesse={20} /></button>}
        </div>
      ) : null}
    </>
  )
}
