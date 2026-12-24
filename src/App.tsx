import { useEffect } from 'react'
import BegriffFenster from './components/BegriffFenster'
import Hinweis from './components/Hinweis'
import Icon from './components/Icon'
import type { IconName } from './icons'
import Begriffe from './pages/Begriffe'
import FachSeite from './pages/FachSeite'
import Leser from './pages/Leser'
import Luecken from './pages/Luecken'
import Mehr from './pages/Mehr'
import Neu from './pages/Neu'
import Plan from './pages/Plan'
import Start from './pages/Start'
import Suche from './pages/Suche'
import Test from './pages/Test'
import Ueben from './pages/Ueben'
import Wichtig from './pages/Wichtig'
import { aktualisiere, useUpdateBereit } from './pwa'
import { pfad, useRoute } from './router'
import { useZustand } from './speicher'

const TABS: { href: string; seite: string; icon: IconName; text: string }[] = [
  { href: pfad.start(), seite: '', icon: 'heute', text: 'Heute' },
  { href: pfad.ueben(), seite: 'ueben', icon: 'ueben', text: 'Üben' },
  { href: pfad.suche(), seite: 'suche', icon: 'suche', text: 'Suchen' },
  { href: pfad.plan(), seite: 'plan', icon: 'plan', text: 'Plan' },
  { href: pfad.mehr(), seite: 'mehr', icon: 'mehr', text: 'Mehr' },
]

/** Unterseiten gehören zu einem Punkt im Menü */
const GEHOERT_ZU: Record<string, string> = { fach: '', begriffe: 'ueben', wichtig: 'ueben', woche: 'plan', neu: 'mehr' }

function useDesign() {
  const { design } = useZustand()
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const anwenden = () => {
      const dunkel = design === 'dunkel' || (design === 'auto' && mq.matches)
      document.documentElement.classList.toggle('dark', dunkel)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dunkel ? '#161c1f' : '#e8edef')
    }
    anwenden()
    mq.addEventListener('change', anwenden)
    return () => mq.removeEventListener('change', anwenden)
  }, [design])
}

export default function App() {
  useDesign()
  const route = useRoute()
  const [seite = '', param] = route.teile
  const updateBereit = useUpdateBereit()
  const schluessel = route.teile.join('/') + '?' + route.query.toString()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [schluessel])

  let inhalt
  if (seite === 'fach' && param) inhalt = <FachSeite id={param} />
  else if (seite === 'zettel' && param) inhalt = <Leser id={param} weiter={route.query.has('weiter')} marke={route.query.get('marke') ?? undefined} />
  else if (seite === 'test' && param) inhalt = <Test art="zettel" id={param} />
  else if (seite === 'abschluss' && param) inhalt = <Test art="fach" id={param} />
  else if (seite === 'falsche' && param) inhalt = <Test art="falsche" id={param} />
  else if (seite === 'luecken' && param) inhalt = <Luecken fach={param} />
  else if (seite === 'begriffe' && param) inhalt = <Begriffe fach={param} />
  else if (seite === 'wichtig' && param) inhalt = <Wichtig fach={param} />
  else if (seite === 'ueben') inhalt = <Ueben fach={param} />
  else if (seite === 'suche') inhalt = <Suche />
  else if (seite === 'plan') inhalt = <Plan fach={param} />
  else if (seite === 'woche') inhalt = <Plan woche />
  else if (seite === 'neu') inhalt = <Neu bearbeiten={route.query.get('bearbeiten') ?? undefined} />
  else if (seite === 'mehr') inhalt = <Mehr />
  else inhalt = <Start />

  // Beim Lesen und Üben stört das Menü auf dem Handy, am Laptop bleibt es an der Seite.
  const konzentriert = ['zettel', 'test', 'abschluss', 'falsche', 'luecken'].includes(seite)
  const aktiv = GEHOERT_ZU[seite] ?? (konzentriert ? (seite === 'zettel' ? '' : 'ueben') : seite)

  return (
    <div className="lg:pl-52">
      {updateBereit && (
        <button type="button" onClick={() => void aktualisiere(true)} className="sicher-oben fixed inset-x-0 top-0 z-50 min-h-12 bg-tinte px-4 py-2 text-center font-bold text-grund">
          Neue Lernzettel sind da. Tippen zum Aktualisieren.
        </button>
      )}
      <main key={schluessel}>{inhalt}</main>
      <nav
        aria-label="Hauptmenü"
        className={`sicher-unten fixed inset-x-0 bottom-0 z-40 border-t border-linie bg-grund/95 backdrop-blur-md lg:inset-y-0 lg:right-auto lg:w-52 lg:border-t-0 lg:border-r lg:pt-8 ${konzentriert ? 'max-lg:hidden' : ''}`}
      >
        <div className="mx-auto grid max-w-2xl grid-cols-5 lg:grid-cols-1 lg:gap-1 lg:px-3">
          <span className="mb-4 hidden px-3 font-schrift text-xl lg:block">Lernzettel</span>
          {TABS.map((t) => (
            <a
              key={t.text}
              href={t.href}
              aria-current={aktiv === t.seite ? 'page' : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 pt-1.5 text-[0.8rem] lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:pt-0 lg:text-base ${
                aktiv === t.seite ? 'font-bold text-tinte lg:bg-blatt' : 'text-weich'
              }`}
            >
              <span className={`grid place-items-center rounded-full px-4 py-0.5 text-[1.2rem] lg:p-0 ${aktiv === t.seite ? 'bg-tinte text-grund lg:bg-transparent lg:text-tinte' : ''}`}>
                <Icon name={t.icon} />
              </span>
              {t.text}
            </a>
          ))}
        </div>
      </nav>
      <BegriffFenster />
      <Hinweis />
    </div>
  )
}
