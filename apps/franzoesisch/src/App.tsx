import { useEffect } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChartColumn, CircleQuestionMark, Layers, MapPinned, PencilLine, Puzzle, SlidersHorizontal, Ticket, type LucideIcon } from 'lucide-react'
import { db } from './db'
import { DEFAULT_SETTINGS } from './types'
import { loadData } from './data'
import { setAussprache } from './audio'
import { kontext, THEMEN } from './motivation'
import { learnedIds, situationStatus } from './progress'
import { offeneStufen } from './verben'
import { useIstFokus } from './fokus'
import Fehlergrenze from './components/Fehlergrenze'
import Belohnungen from './components/Belohnungen'
import StatusLeiste from './components/StatusLeiste'
import PassLeiste from './components/PassLeiste'
import Randeffekt from './components/Randeffekt'
import { ALLE_BELOHNUNGEN } from './content/pass'
import { besitztId } from './pass'
import Vokabeln from './pages/Vokabeln'
import Quiz from './pages/Quiz'
import Satzbau from './pages/Satzbau'
import Verben from './pages/Verben'
import Ziele from './pages/Ziele'
import Pass from './pages/Pass'
import Statistik from './pages/Statistik'
import Einstellungen from './pages/Einstellungen'

type Punkt = { to: string; label: string; fr: string; Bild: LucideIcon }
const TABS: Punkt[] = [
  { to: '/vokabeln', label: 'Vokabeln', fr: 'les mots', Bild: Layers },
  { to: '/quiz', label: 'Quiz', fr: 'le quiz', Bild: CircleQuestionMark },
  { to: '/satzbau', label: 'Sätze', fr: 'les phrases', Bild: Puzzle },
  { to: '/verben', label: 'Verben', fr: 'les verbes', Bild: PencilLine },
  { to: '/ziele', label: 'Ziele', fr: 'les objectifs', Bild: MapPinned },
]
const EXTRA: Punkt[] = [
  { to: '/pass', label: 'Reise-Pass', fr: 'le passeport', Bild: Ticket },
  { to: '/statistik', label: 'Statistik', fr: 'les progrès', Bild: ChartColumn },
  { to: '/einstellungen', label: 'Einstellungen', fr: 'les réglages', Bild: SlidersHorizontal },
]

function useAussehen() {
  const s = { ...DEFAULT_SETTINGS, ...useLiveQuery(() => db.settings.get('me')) }
  useEffect(() => { setAussprache(s.stimme, s.tempo) }, [s.stimme, s.tempo])
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dunkel = s.theme === 'dunkel' || (s.theme === 'system' && mq.matches)
      const el = document.documentElement
      el.classList.toggle('dark', dunkel)
      const f = THEMEN.find((t) => t.id === s.accent) ?? ALLE_BELOHNUNGEN.find((b) => b.id === s.accent)
      const farbe = f && (dunkel ? f.dunkel : f.hell)
      if (farbe && s.accent !== 'bleu') el.style.setProperty('--akzent', farbe); else el.style.removeProperty('--akzent')
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dunkel ? '#0e1628' : '#eef3fc')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [s.theme, s.accent])
}

/** Was die Erfolge wissen müssen: Situationen, Reise-Block, Verbstufen. */
function useKontext() {
  useEffect(() => {
    kontext.hole = async () => {
      const [data, cards] = await Promise.all([loadData(), db.cards.toArray()])
      const gelernt = learnedIds(cards)
      const reise = data.words.filter((w) => w.reise)
      return {
        situationen: situationStatus(data.words, gelernt).filter((s) => s.ready).length,
        reiseWoerter: reise.length ? reise.filter((w) => gelernt.has(w.id)).length / reise.length : 0,
        verbStufen: offeneStufen(data.verben.values(), new Map(cards.filter((c) => c.kind === 'form').map((c) => [c.refId, c]))),
      }
    }
  }, [])
}

const Marke = () => <span lang="fr" className="font-hand text-[1.15rem] leading-loose whitespace-nowrap text-akzent">Mot à Mot</span>

export default function App() {
  useAussehen()
  useKontext()
  const pfad = useLocation().pathname
  const fokus = useIstFokus()
  const seitenLink = ({ to, label, fr, Bild }: Punkt) => (
    <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-12 items-center gap-3 rounded-[12px] px-3 ${isActive ? 'bg-blatt font-bold text-akzent' : 'hover:bg-blatt-2'}`}>
      <Bild size={22} /><span className="flex-1">{label}</span><span lang="fr" className="font-hand text-xs font-normal whitespace-nowrap text-leise">{fr}</span>
    </NavLink>
  )
  return (
    <div className="flex h-full">
      <Belohnungen />
      <Rand />
      <aside className="hidden w-72 shrink-0 flex-col gap-1 border-r border-linie p-4 md:flex">
        <div className="mb-2 px-3"><Marke /></div>
        <StatusLeiste />
        <div className="mt-3 flex flex-col gap-1">{TABS.map(seitenLink)}</div>
        <div className="mt-3 flex flex-col gap-1 border-t border-linie pt-3">{EXTRA.map(seitenLink)}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className={fokus ? 'pt-[env(safe-area-inset-top)] max-md:[&>*]:hidden' : 'pt-[env(safe-area-inset-top)]'}>
          <header className="flex items-center gap-1 px-4 pt-1.5 md:hidden">
            <Marke />
            <span className="flex-1" />
            <StatusLeiste kompakt />
            {EXTRA.filter((t) => t.to !== '/pass').map(({ to, label, Bild }) => (
              <NavLink key={to} to={to} aria-label={label} className={({ isActive }) => `flex h-11 w-11 items-center justify-center rounded-full ${isActive ? 'text-akzent' : 'text-leise'}`}><Bild size={22} /></NavLink>
            ))}
          </header>
          <PassLeiste />
        </div>
        <main key={pfad} className={`flex-1 overflow-y-auto px-4 pt-3 md:px-8 md:pt-6 md:pb-8 ${fokus ? 'pb-[max(1rem,env(safe-area-inset-bottom))]' : 'pb-28'}`}>
          <div className="mx-auto max-w-2xl">
            <Fehlergrenze seite={pfad}>
              <Routes>
                <Route path="/" element={<Navigate to="/vokabeln" replace />} />
                <Route path="/vokabeln" element={<Vokabeln />} />
                <Route path="/quiz" element={<Quiz />} />
                <Route path="/satzbau" element={<Satzbau />} />
                <Route path="/verben" element={<Verben />} />
                <Route path="/ziele" element={<Ziele />} />
                <Route path="/pass" element={<Pass />} />
                <Route path="/statistik" element={<Statistik />} />
                <Route path="/einstellungen" element={<Einstellungen />} />
                <Route path="*" element={<Navigate to="/vokabeln" replace />} />
              </Routes>
            </Fehlergrenze>
          </div>
        </main>
        {!fokus && (
          <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-linie bg-blatt pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Hauptmenü">
            {TABS.map(({ to, label, Bild }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.8rem] ${isActive ? 'font-bold text-akzent' : 'text-leise'}`}>
                {({ isActive }) => (
                  <>
                    <Bild size={24} strokeWidth={isActive ? 2.4 : 2} />
                    {label}
                    {isActive && <svg viewBox="0 0 48 6" className="absolute bottom-1 h-1.5 w-12" aria-hidden><path d="M2 4C12 1 20 5 28 3s12-1 18 0" fill="none" stroke="var(--weiblich)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="60" style={{ animation: 'strich .35s ease-out' }} /></svg>}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </div>
  )
}

/** Randeffekt nur, wenn er freigeschaltet ist. */
function Rand() {
  const s = useLiveQuery(() => db.settings.get('me'))
  const p = useLiveQuery(() => db.profile.get('me'))
  const art = s?.edgeEffect ?? ''
  return <Randeffekt art={art && p && besitztId(p, `effekt-${art}`) ? art : ''} />
}
