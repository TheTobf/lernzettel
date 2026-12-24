import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Headphones, Keyboard, ListChecks, Shuffle, X, type LucideIcon } from 'lucide-react'
import { loadData, type LearnData } from '../data'
import { db } from '../db'
import { speak } from '../audio'
import { DEFAULT_SETTINGS, type Settings } from '../types'
import { isLearned, quizQueue, rate, Rating, type QueueItem } from '../srs'
import { addResult, antwortKlein, antwortVon, choicesFor, pruefeTippen, tippHinweis, verdict, type QuizMode, type QuizStats } from '../quiz'
import { korrektur, mitArtikel, type Urteil } from '../text'
import { correctSound, vibrate, wrongSound } from '../sfx'
import { belohnen, comboXp, merkeCombo, merkeQuizPerfekt, sammeln, XP } from '../motivation'
import SentenceText from '../components/SentenceText'
import PlayButtons from '../components/PlayButtons'
import { AkzentEingabe, ArtikelWort, Leer, Titel, UebungsKopf } from '../components/Bausteine'

type ModeChoice = QuizMode | 'gemischt'

const MODES: { id: ModeChoice; Bild: LucideIcon; label: string; desc: string }[] = [
  { id: 'auswahl', Bild: ListChecks, label: 'Auswählen', desc: 'Vier Wörter, eins passt in die Lücke' },
  { id: 'tippen', Bild: Keyboard, label: 'Eintippen', desc: 'Selbst schreiben – mit Tasten für Akzente' },
  { id: 'hoeren', Bild: Headphones, label: 'Hören', desc: 'Satz nur hören, dann das Wort wählen' },
  { id: 'gemischt', Bild: Shuffle, label: 'Gemischt', desc: 'Alle drei abwechselnd' },
]

interface Run {
  queue: QueueItem[]
  modes: QuizMode[]
  idx: number
  combo: number
  stats: QuizStats
  retried: Set<string>
}

export default function Quiz() {
  const [data, setData] = useState<LearnData>()
  const [mode, setMode] = useState<ModeChoice>('auswahl')
  const [run, setRun] = useState<Run>()
  const [done, setDone] = useState<QuizStats>()
  const cards = useLiveQuery(() => db.cards.toArray())
  const stored = useLiveQuery(() => db.settings.get('me'))
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored }

  useEffect(() => { loadData().then(setData) }, [])
  const queue = useMemo(() => (data && cards ? quizQueue(data.words, cards) : []), [data, cards])
  if (!data || !cards) return <p className="text-leise">Wird geladen …</p>

  const learnedCount = cards.filter((c) => c.kind === 'vokabel' && isLearned(c)).length
  const learned = new Set(cards.filter((c) => c.kind === 'vokabel' && isLearned(c)).map((c) => c.refId))

  const start = () => {
    const pick = (i: number): QuizMode => (mode === 'gemischt' ? (['auswahl', 'tippen', 'hoeren'] as const)[i % 3] : mode)
    setDone(undefined)
    setRun({ queue, modes: queue.map((_, i) => pick(i)), idx: 0, combo: 0, stats: { total: 0, right: 0, bestCombo: 0, wrong: [] }, retried: new Set() })
  }

  if (run) {
    return <Runde key={run.idx} data={data} run={run} learned={learned} settings={settings} onUpdate={setRun}
      onFinish={(st) => {
        setRun(undefined); setDone(st); setTimeout(sammeln, 400)
        if (st.total >= 5 && st.right === st.total) { merkeQuizPerfekt(); void belohnen(25, { dailyGoal: settings.dailyGoal }) }
      }} />
  }

  return (
    <section className="space-y-4">
      <Titel de="Quiz" fr="le quiz" />
      {done && <Auswertung st={done} />}
      {learnedCount < 4 ? (
        <Leer><p>Das Quiz fragt nur Wörter ab, die du schon gelernt hast. Ab vier Karteikarten geht es los.</p><Link to="/vokabeln" className="knopf-haupt">Zu den Vokabeln</Link></Leer>
      ) : (
        <>
          <div className="blatt zeilen overflow-hidden">
            {MODES.map(({ id, Bild, label, desc }) => (
              <button key={id} onClick={() => setMode(id)} aria-pressed={mode === id} className={`flex w-full items-center gap-4 p-4 text-left ${mode === id ? 'bg-akzent text-auf-akzent' : ''}`}>
                <Bild size={26} className="shrink-0" /><span className="flex-1"><span className="block font-bold">{label}</span><span className={`block text-sm ${mode === id ? '' : 'text-leise'}`}>{desc}</span></span>
                {mode === id && <Check size={22} />}
              </button>
            ))}
          </div>
          {queue.length ? <button onClick={start} className="knopf-haupt min-h-14 w-full text-lg">{queue.length} {queue.length === 1 ? 'Satz' : 'Sätze'} starten</button>
            : <Leer><p>Gerade ist nichts offen. Lerne neue Karteikarten oder schau morgen wieder vorbei.</p></Leer>}
        </>
      )}
    </section>
  )
}

function Auswertung({ st }: { st: QuizStats }) {
  const v = verdict(st)
  return (
    <div className="blatt pop-in space-y-1 p-4">
      <div lang="fr" className={`font-hand text-2xl leading-loose ${st.right / Math.max(1, st.total) >= 0.6 ? 'text-richtig' : 'text-akzent'}`}>{v.fr}</div>
      <div><b>{st.right} von {st.total} richtig.</b> {v.de}{st.bestCombo >= 3 && ` Längste Serie: ${st.bestCombo}.`}</div>
      {st.wrong.length > 0 && <div className="text-leise">Noch einmal ansehen: <span lang="fr">{[...new Set(st.wrong.map(mitArtikel))].join(', ')}</span></div>}
    </div>
  )
}

function Runde({ data, run, learned, settings, onUpdate, onFinish }: {
  data: LearnData
  run: Run
  learned: Set<string>
  settings: Settings
  onUpdate: (r: Run) => void
  onFinish: (st: QuizStats) => void
}) {
  const item = run.queue[run.idx]
  const mode = run.modes[run.idx] ?? 'auswahl'
  const sentence = data.sentences.get(item.word.sentenceIds[0])!
  const answer = antwortVon(sentence)
  const [result, setResult] = useState<{ urteil: Urteil; given: string }>()
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const shownAt = useRef(Date.now())
  const sfx = { volume: settings.volume, muted: settings.muted }
  const choices = useMemo(
    () => choicesFor(item.word, sentence, data, learned),
    [item, sentence, data, learned],
  )

  useEffect(() => {
    setResult(undefined); setInput(''); shownAt.current = Date.now()
    if (mode === 'hoeren' && !settings.muted) speak(sentence.fr, { volume: settings.volume })
    if (mode === 'tippen') setTimeout(() => inputRef.current?.focus(), 50)
  }, [run.idx]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = useCallback(async (given: string) => {
    if (result) return
    const urteil: Urteil = mode === 'tippen' ? pruefeTippen(given, sentence) : given === antwortKlein(sentence, item.word) ? 'richtig' : 'falsch'
    const ok = urteil !== 'falsch'
    setResult({ urteil, given })
    const combo = ok ? run.combo + 1 : 0
    if (ok) { correctSound(combo, sfx); vibrate(settings.vibration) } else { wrongSound(sfx); vibrate(settings.vibration, [30, 40, 30]) }
    if (!settings.muted && mode !== 'hoeren') setTimeout(() => speak(sentence.fr, { volume: settings.volume }), 350)
    // Nur der erste Versuch zählt fürs FSRS; falsche Wörter kommen am Ende der Runde nochmal
    const retry = run.retried.has(item.word.id)
    if (!retry) { merkeCombo(combo); void belohnen(ok ? (urteil === 'fast' ? XP.quizFast : XP.quizRichtig) + comboXp(combo) : XP.quizFalsch, { dailyGoal: settings.dailyGoal }) }
    const card = retry ? undefined : await rate(item.word, item.card, urteil === 'fast' ? Rating.Hard : ok ? Rating.Good : Rating.Again, Date.now() - shownAt.current, db, Date.now(), 'quiz')
    const queue = !ok && !retry ? [...run.queue, { word: item.word, card }] : run.queue
    const modes = !ok && !retry ? [...run.modes, mode] : run.modes
    const retried = !ok ? new Set(run.retried).add(item.word.id) : run.retried
    onUpdate({ ...run, queue, modes, retried, combo, stats: retry ? run.stats : addResult(run.stats, item.word, ok, combo) })
  }, [result, mode, sentence, answer, run, item, settings]) // eslint-disable-line react-hooks/exhaustive-deps

  const next = useCallback(() => {
    if (run.idx + 1 >= run.queue.length) onFinish(run.stats)
    else onUpdate({ ...run, idx: run.idx + 1 })
  }, [run, onFinish, onUpdate])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (result && e.key === 'Enter') { e.preventDefault(); next(); return }
      if (!result && mode !== 'tippen' && ['1', '2', '3', '4'].includes(e.key)) void submit(choices[+e.key - 1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [result, mode, choices, submit, next])

  const hideText = mode === 'hoeren' && !result

  const hinweis = tippHinweis(item.word, sentence)
  const u = result?.urteil

  return (
    <section className="space-y-4">
      <UebungsKopf i={run.idx} n={run.queue.length} combo={run.combo} onQuit={() => onFinish(run.stats)} />
      <div className={`blatt space-y-3 p-5 ${u === 'falsch' ? 'shake' : ''}`}>
        <div className="text-sm text-leise">{mode === 'auswahl' ? 'Welches Wort fehlt?' : mode === 'tippen' ? 'Schreib das fehlende Wort.' : 'Hör zu: Welches Wort kommt vor?'}</div>
        {hideText ? (
          <div className="flex justify-center py-8"><PlayButtons text={sentence.fr} volume={settings.volume} /></div>
        ) : (
          <div className="flex items-start gap-3">
            <SentenceText sentence={sentence} hideTarget={!result} className="flex-1 text-2xl" />
            {result && <PlayButtons text={sentence.fr} size="sm" volume={settings.volume} />}
          </div>
        )}
        {(!hideText || result) && <div className="text-leise">{sentence.de}</div>}
        {mode === 'tippen' && !result && (
          <div>Gesucht: <b>{hinweis.de}</b>{hinweis.grundform && <span className="text-leise"> (Grundform: <span lang="fr">{hinweis.grundform}</span>)</span>}</div>
        )}
        {u && (
          <div className={`pop-in rounded-[12px] p-3 ${u === 'richtig' ? 'bg-richtig/15' : u === 'fast' ? 'bg-gold-flaeche/25' : 'bg-falsch/10'}`}>
            <div className="flex items-center gap-1.5 font-bold">{u === 'falsch' ? <X size={20} className="text-falsch" /> : <Check size={20} className="text-richtig" />}{u === 'richtig' ? 'Richtig' : u === 'fast' ? 'Fast richtig – achte auf die Akzente' : 'Leider falsch'}</div>
            <div className="text-lg"><b lang="fr">{u === 'fast' ? korrektur(result!.given, answer).map((x, i) => <span key={i} className={x.rot ? 'text-weiblich underline decoration-2 underline-offset-4' : ''}>{x.c}</span>) : answer}</b>
              {hinweis.grundform && <span className="text-leise">, von <ArtikelWort w={item.word} /></span>} = {item.word.meaningsDe.join(', ')}</div>
            {u === 'falsch' && result!.given && <div className="text-sm text-leise">Deine Antwort: <span lang="fr">{result!.given}</span></div>}
          </div>
        )}
      </div>

      {mode === 'tippen' && !result ? (
        <AkzentEingabe wert={input} setWert={setInput} eingabe={inputRef} onSubmit={() => void submit(input)} platzhalter={`${hinweis.erster} … (${hinweis.laenge} Zeichen)`} />
      ) : !result ? (
        <div className="grid grid-cols-2 gap-2">
          {choices.map((c) => <button key={c} onClick={() => void submit(c)} lang="fr" className="knopf-rand min-h-16 text-xl [overflow-wrap:anywhere] text-tinte">{c}</button>)}
        </div>
      ) : <button onClick={next} className="knopf-haupt min-h-14 w-full text-lg">Weiter</button>}
    </section>
  )
}
