import { useEffect, useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Headphones, Keyboard, Lock, Shapes, Zap, type LucideIcon } from 'lucide-react'
import { loadData, type LearnData } from '../data'
import { db } from '../db'
import { speak } from '../audio'
import { formenFuer, isMastered, pickRound, stageProgress, STUFEN, UNLOCK_AT, unlockedStages, type Form, type VerbStufe } from '../verben'
import { DEFAULT_SETTINGS, type Settings } from '../types'
import { Fragespiel, Memory, type Spiel } from '../components/VerbSpiele'
import { Titel } from '../components/Bausteine'
import { verdict } from '../quiz'
import { sammeln } from '../motivation'

const SPIELE: { id: Spiel; Bild: LucideIcon; label: string; desc: string }[] = [
  { id: 'blitz', Bild: Zap, label: 'Blitz', desc: 'Form wählen, bevor die Zeit um ist' },
  { id: 'hoeren', Bild: Headphones, label: 'Hören', desc: 'Form hören und erkennen' },
  { id: 'memory', Bild: Shapes, label: 'Memory', desc: 'Französisch und Deutsch als Paar' },
  { id: 'tippen', Bild: Keyboard, label: 'Eintippen', desc: 'Form selbst schreiben' },
]
const PERSON = ['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles']

/** Konjugations-Trainer: sieben Stufen, jede öffnet sich, wenn 80 % der vorigen sitzen. */
export default function Verben() {
  const [data, setData] = useState<LearnData>()
  const [wahl, setWahl] = useState<VerbStufe>()
  const [spiel, setSpiel] = useState<{ id: Spiel; round: Form[] }>()
  const [last, setLast] = useState<{ right: number; total: number; neu?: string }>()
  const cardsArr = useLiveQuery(() => db.cards.where('kind').equals('form').toArray())
  const settings: Settings = { ...DEFAULT_SETTINGS, ...useLiveQuery(() => db.settings.get('me')) }
  useEffect(() => { loadData().then(setData) }, [])
  const cards = useMemo(() => new Map((cardsArr ?? []).map((c) => [c.refId, c])), [cardsArr])
  const formen = useMemo(() => data && (Object.fromEntries(STUFEN.map((s) => [s.id, formenFuer(s.id, data.verben.values())])) as Record<VerbStufe, Form[]>), [data])
  if (!formen || !cardsArr) return <p className="text-leise">Verben werden geladen …</p>

  const stand = Object.fromEntries(STUFEN.map((s) => [s.id, stageProgress(formen[s.id], cards)])) as Record<VerbStufe, ReturnType<typeof stageProgress>>
  const frei = unlockedStages(Object.fromEntries(STUFEN.map((s) => [s.id, stand[s.id].ratio])) as Record<VerbStufe, number>)
  const aktuell = wahl ?? [...STUFEN].reverse().find((s) => frei.has(s.id))!.id
  const st = STUFEN.find((s) => s.id === aktuell)!
  const pool = formen[aktuell]

  if (spiel) {
    const props = { round: spiel.round, pool, cards, settings, onDone: (r: { right: number; total: number }) => { setLast(r); setSpiel(undefined); setTimeout(sammeln, 250) } }
    return spiel.id === 'memory' ? <Memory {...props} /> : <Fragespiel {...props} mode={spiel.id} />
  }
  const start = (id: Spiel) => { setLast(undefined); setSpiel({ id, round: id === 'memory' ? pickRound(pool, cards, 12, 8) : pickRound(pool, cards, 12, 6) }) }
  const gesperrt = STUFEN.find((s) => !frei.has(s.id))
  const verben = [...new Set(pool.map((f) => f.inf))]

  return (
    <section className="space-y-4">
      <Titel de="Verben" fr="les verbes" />
      {last && last.total > 0 && <div className="blatt pop-in p-4"><span lang="fr" className="font-hand text-2xl leading-loose text-richtig">{verdict(last).fr}</span><br /><b>{last.right} von {last.total}</b> richtig.</div>}

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {STUFEN.map((s, i) => {
          const offen = frei.has(s.id), p = stand[s.id]
          return (
            <button key={s.id} disabled={!offen} onClick={() => { setWahl(s.id); setLast(undefined) }} aria-pressed={aktuell === s.id}
              className={`w-36 shrink-0 rounded-[14px] p-3 text-left ${aktuell === s.id ? 'bg-akzent text-auf-akzent' : 'bg-blatt'} ${offen ? '' : 'opacity-60'}`}>
              <div className="flex items-center gap-1 text-sm">{offen ? `Stufe ${i + 1}` : <><Lock size={14} /> Stufe {i + 1}</>}</div>
              <div className="leading-tight font-bold">{s.label}</div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-tinte/15"><div className="h-full rounded-full bg-gold-flaeche" style={{ width: `${p.ratio * 100}%` }} /></div>
              <div className="mt-1 text-xs">{p.mastered} von {p.total} sicher</div>
            </button>
          )
        })}
      </div>
      {gesperrt?.needs && <p className="text-sm text-leise">„{gesperrt.label}“ öffnet sich, wenn du {UNLOCK_AT * 100} % von „{STUFEN.find((s) => s.id === gesperrt.needs)!.label}“ sicher kannst.</p>}

      <details className="blatt p-4" open={stand[aktuell].mastered === 0}>
        <summary className="cursor-pointer font-bold">So geht’s</summary>
        <div className="space-y-2 pt-2">
          {st.regel.map((r) => <p key={r}>{r}</p>)}
          {st.endungen && <div lang="fr" className="grid grid-cols-3 gap-1.5 text-center">{st.endungen.map((e, i) => <div key={i} className="rounded-[10px] bg-blatt-2 py-1.5"><div className="text-xs text-leise">{PERSON[i]}</div><div className="font-bold text-weiblich">-{e}</div></div>)}</div>}
          <button onClick={() => speak(st.beispiel.fr, { volume: settings.volume })} className="block w-full rounded-[12px] bg-blatt-2 p-3 text-left"><b lang="fr">{st.beispiel.fr}</b><br /><span className="text-leise">{st.beispiel.de}</span></button>
        </div>
      </details>

      <div className="blatt zeilen">
        {SPIELE.map(({ id, Bild, label, desc }) => (
          <button key={id} onClick={() => start(id)} className="flex min-h-16 w-full items-center gap-4 px-4 text-left">
            <Bild size={26} className="shrink-0 text-akzent" /><span><span className="block font-bold">{label}</span><span className="block text-sm text-leise">{desc}</span></span>
          </button>
        ))}
      </div>

      <h2 className="pt-2 text-xl font-bold">Alle Formen dieser Stufe</h2>
      <p className="text-sm text-leise">Antippen liest vor. Unterstrichen: in Arbeit. Mit Häkchen: sitzt.</p>
      <div className="blatt zeilen px-4">
        {verben.map((inf) => (
          <div key={inf} className="py-3">
            <div lang="fr" className="font-bold">{inf}</div>
            <div className="flex flex-wrap gap-x-3">
              {pool.filter((f) => f.inf === inf).map((f) => {
                const c = cards.get(f.id)
                return <button key={f.id} lang="fr" onClick={() => speak(f.sprich, { volume: settings.volume })} className={`min-h-11 min-w-11 text-left ${isMastered(c) ? 'font-semibold text-richtig' : c ? 'underline decoration-gold-flaeche decoration-2 underline-offset-4' : ''}`}>{f.voll}{isMastered(c) && ' ✓'}</button>
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
