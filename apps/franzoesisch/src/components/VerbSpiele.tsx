import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import type { Grade } from 'ts-fsrs'
import { db } from '../db'
import { speak } from '../audio'
import { rate, Rating } from '../srs'
import { optionsFor, verbinde, type Form } from '../verben'
import { shuffle } from '../quiz'
import { korrektur, vergleiche, type Urteil } from '../text'
import { correctSound, unlockSound, vibrate, wrongSound } from '../sfx'
import type { CardState, Settings } from '../types'
import { belohnen, comboXp, merkeCombo, XP } from '../motivation'
import { AkzentEingabe, Laut, UebungsKopf } from './Bausteine'
import PlayButtons from './PlayButtons'

export type Spiel = 'blitz' | 'hoeren' | 'tippen' | 'memory'
export interface SpielProps {
  round: Form[]
  pool: Form[]
  cards: Map<string, CardState>
  settings: Settings
  onDone: (res: { right: number; total: number }) => void
}

const SEKUNDEN = 12

/** Blitz (Form wählen unter Zeitdruck), Hören (Form erkennen) und Eintippen. */
export function Fragespiel({ round, pool, cards, settings, onDone, mode }: SpielProps & { mode: 'blitz' | 'hoeren' | 'tippen' }) {
  const [i, setI] = useState(0)
  const [antwort, setAntwort] = useState<{ urteil: Urteil; gegeben: string }>()
  const [eingabe, setEingabe] = useState('')
  const [st, setSt] = useState({ right: 0, combo: 0 })
  const feld = useRef<HTMLInputElement>(null)
  const uhr = useRef<ReturnType<typeof setTimeout>>(undefined)
  const f = round[i]
  const opts = useMemo(() => (mode === 'tippen' ? [] : optionsFor(f, pool, mode === 'hoeren' ? 'voll' : 'form')), [f, pool, mode])
  const sfx = { volume: settings.volume, muted: settings.muted }
  const zeige = (x: Form) => (mode === 'hoeren' ? x.voll : x.form)

  useEffect(() => {
    if (mode === 'hoeren') speak(f.sprich, { volume: settings.volume })
    if (mode === 'tippen') setTimeout(() => feld.current?.focus(), 50)
    if (mode === 'blitz') uhr.current = setTimeout(() => werten('falsch', ''), SEKUNDEN * 1000)
    return () => clearTimeout(uhr.current)
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps

  const werten = (urteil: Urteil, gegeben: string) => {
    if (antwort) return
    clearTimeout(uhr.current)
    const ok = urteil !== 'falsch'
    setAntwort({ urteil, gegeben })
    const combo = ok ? st.combo + 1 : 0
    setSt({ right: st.right + (ok ? 1 : 0), combo })
    if (ok) { correctSound(combo, sfx); vibrate(settings.vibration) } else { wrongSound(sfx); vibrate(settings.vibration, [30, 40, 30]) }
    if (mode !== 'hoeren' && !settings.muted) setTimeout(() => speak(f.sprich, { volume: settings.volume }), 300)
    const note: Grade = urteil === 'fast' ? Rating.Hard : ok ? Rating.Good : Rating.Again
    void rate({ id: f.id }, cards.get(f.id), note, undefined, db, Date.now(), 'form')
    merkeCombo(combo)
    void belohnen(ok ? (urteil === 'fast' ? XP.formFast : XP.formRichtig) + comboXp(combo) : XP.formFalsch, { dailyGoal: settings.dailyGoal })
  }
  const weiter = () => {
    if (i + 1 >= round.length) return onDone({ right: st.right, total: round.length })
    setAntwort(undefined); setEingabe(''); setI(i + 1)
  }

  return (
    <section className="space-y-4">
      <UebungsKopf i={i} n={round.length} combo={st.combo} onQuit={() => onDone({ right: st.right, total: i })} />
      <div className={`blatt space-y-3 p-5 ${antwort?.urteil === 'falsch' ? 'shake' : ''}`}>
        {mode === 'hoeren' && !antwort ? (
          <><div className="text-sm text-leise">Was hörst du?</div><div className="flex justify-center py-6"><PlayButtons text={f.sprich} volume={settings.volume} /></div></>
        ) : (
          <>
            <div className="text-sm text-leise"><b lang="fr" className="text-base text-tinte">{f.inf}</b>, {f.de}</div>
            <div lang="fr" className="text-3xl leading-tight font-bold">
              {antwort ? <span>{verbinde(f.pronomen, '').trim()}{f.pronomen.endsWith('’') ? '' : ' '}<span className="text-akzent">{antwort.urteil === 'fast' ? korrektur(antwort.gegeben, f.form).map((x, k) => <span key={k} className={x.rot ? 'text-weiblich underline' : ''}>{x.c}</span>) : f.form}</span></span>
                : <span>{f.pronomen} <span className="inline-block min-w-24 border-b-[3px] border-akzent">&nbsp;</span></span>}
            </div>
            {mode === 'blitz' && !antwort && <div className="h-1.5 overflow-hidden rounded-full bg-blatt-2"><div key={i} className="h-full origin-left bg-gold-flaeche" style={{ animation: `schrumpfen ${SEKUNDEN}s linear forwards` }} /></div>}
          </>
        )}
        {antwort && (
          <div className={`pop-in rounded-[12px] p-3 ${antwort.urteil === 'richtig' ? 'bg-richtig/15' : antwort.urteil === 'fast' ? 'bg-gold-flaeche/25' : 'bg-falsch/10'}`}>
            <div className="flex items-center gap-1.5 font-bold">{antwort.urteil === 'falsch' ? <X size={20} className="text-falsch" /> : <Check size={20} className="text-richtig" />}
              {antwort.urteil === 'richtig' ? 'Richtig' : antwort.urteil === 'fast' ? 'Fast richtig – achte auf die Akzente' : antwort.gegeben ? 'Leider falsch' : 'Die Zeit ist um'}</div>
            <div><span lang="fr">{f.voll}</span> {settings.lautschrift && f.laut && <Laut className="text-leise">{f.laut}</Laut>} = {f.de}</div>
          </div>
        )}
      </div>
      {antwort ? <button onClick={weiter} className="knopf-haupt min-h-14 w-full text-lg">Weiter</button>
        : mode === 'tippen' ? <AkzentEingabe wert={eingabe} setWert={setEingabe} eingabe={feld} platzhalter="Form eintippen"
          onSubmit={() => werten(vergleiche(eingabe, [f.form, f.voll, f.sprich, ...f.auch, ...f.auch.map((x) => verbinde(f.pronomen, x))]), eingabe)} />
        : <div className="grid grid-cols-2 gap-2">{opts.map((o) => <button key={o.id} lang="fr" onClick={() => werten(o.id === f.id ? 'richtig' : 'falsch', zeige(o))} className="knopf-rand min-h-16 text-lg text-tinte">{zeige(o)}</button>)}</div>}
    </section>
  )
}

/** Memory: französische Form und deutsche Entsprechung als Paare. */
export function Memory({ round, settings, onDone }: SpielProps) {
  const paare = useMemo(() => round.filter((f, i) => round.findIndex((g) => g.de === f.de || g.voll === f.voll) === i).slice(0, 6), [round])
  const deck = useMemo(() => shuffle(paare.flatMap((f) => [{ key: `f${f.id}`, f, text: f.voll, fr: true }, { key: `d${f.id}`, f, text: f.de.replace(' / Sie', ', Sie'), fr: false }])), [paare])
  const [offen, setOffen] = useState<string[]>([])
  const [gefunden, setGefunden] = useState<Set<string>>(new Set())
  const [zuege, setZuege] = useState(0)
  const sfx = { volume: settings.volume, muted: settings.muted }
  const tipp = (k: string) => {
    if (offen.length === 2 || offen.includes(k) || gefunden.has(k.slice(1))) return
    const neu = [...offen, k]
    setOffen(neu)
    const d = deck.find((x) => x.key === k)!
    if (d.fr && !settings.muted) speak(d.f.sprich, { volume: settings.volume })
    if (neu.length < 2) return
    setZuege((m) => m + 1)
    if (neu[0].slice(1) === neu[1].slice(1)) {
      const g = new Set(gefunden).add(k.slice(1))
      setGefunden(g); setOffen([]); correctSound(g.size, sfx)
      void belohnen(4, { dailyGoal: settings.dailyGoal })
      if (g.size === paare.length) setTimeout(() => { unlockSound(sfx); onDone({ right: paare.length, total: paare.length }) }, 900)
    } else setTimeout(() => setOffen([]), 1100)
  }
  return (
    <section className="space-y-4">
      <UebungsKopf i={gefunden.size} n={paare.length} onQuit={() => onDone({ right: gefunden.size, total: paare.length })} />
      <p className="text-center text-sm text-leise">Finde die Paare. {zuege} {zuege === 1 ? 'Zug' : 'Züge'}</p>
      <div className="grid grid-cols-3 gap-2">
        {deck.map((d) => {
          const auf = offen.includes(d.key) || gefunden.has(d.f.id)
          return (
            <button key={d.key} onClick={() => tipp(d.key)} lang={d.fr ? 'fr' : 'de'} aria-label={auf ? d.text : 'verdeckte Karte'}
              className={`flex min-h-26 items-center justify-center rounded-[12px] p-1.5 text-center leading-tight ${gefunden.has(d.f.id) ? 'bg-richtig/20' : auf ? 'bg-blatt shadow-[inset_0_0_0_3px_var(--akzent)]' : 'bg-akzent text-auf-akzent'} ${!auf ? 'font-normal' : d.fr ? 'font-bold' : 'text-[0.95rem]'}`}>
              {auf ? d.text : <span className="font-hand text-2xl" aria-hidden>à</span>}
            </button>
          )
        })}
      </div>
    </section>
  )
}
