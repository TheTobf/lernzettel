import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import type { Grade } from 'ts-fsrs'
import { Captions, ChevronRight, ExternalLink, Headphones, Lightbulb, Lock, Mic, Minus, Plus, Share, TableProperties } from 'lucide-react'
import { loadData, type LearnData } from '../data'
import { db, setzeEinstellung } from '../db'
import { speak, stopSpeaking } from '../audio'
import { DEFAULT_SETTINGS, type CardState, type Settings } from '../types'
import { countNewToday, istFaellig, markKnown, previewIntervals, rate, Rating, tagesplan, type QueueItem } from '../srs'
import { naechsterTag } from '../tag'
import { mitArtikel } from '../text'
import { plattform } from '../stimmen'
import { flipSound, rateSound, tickSound, unlockSound, vibrate } from '../sfx'
import { learnedIds, newlyReached, situationStatus } from '../progress'
import { belohnen, sammeln, XP } from '../motivation'
import { ALLE_BELOHNUNGEN, MINOU, MUSTER_CSS } from '../content/pass'
import type { Medium, Situation } from '../content/ziele'
import SentenceText from '../components/SentenceText'
import PlayButtons from '../components/PlayButtons'
import Typewriter from '../components/Typewriter'
import WortListe, { lektionName } from '../components/WortListe'
import Hoermodus from '../components/Hoermodus'
import Heute from '../components/Heute'
import VerbFenster from '../components/VerbFenster'
import LautHilfe from '../components/LautHilfe'
import StimmeTesten from '../components/StimmeHilfe'
import { ArtikelWort, artText, Laut, Titel, UebungsKopf } from '../components/Bausteine'
import { ShadowFenster } from '../components/Shadowing'

const BUTTONS: { grade: Grade; label: string; cls: string }[] = [
  { grade: Rating.Again, label: 'Nochmal', cls: 'bg-blatt text-falsch shadow-[inset_0_0_0_2px_var(--falsch)]' },
  { grade: Rating.Hard, label: 'Schwer', cls: 'bg-blatt-2' },
  { grade: Rating.Good, label: 'Gut', cls: 'bg-akzent text-auf-akzent' },
  { grade: Rating.Easy, label: 'Einfach', cls: 'bg-blatt-2' },
]

interface Session {
  queue: QueueItem[]
  idx: number
  before: Set<string>
  started: number
  reviewed: number
  good: number
  known: number
  /** Kartenstand vor der ersten Bewertung je Position – damit Zurückspringen + neu Bewerten sauber überschreibt */
  vorher: Record<number, CardState | null>
  /** weiteste erreichte Position (Weiter-Knopf geht nur bis hierhin) */
  max: number
}

interface Result { session: Session; situationen: Situation[]; medien: Medium[] }

export default function Vokabeln() {
  const [data, setData] = useState<LearnData>()
  const [view, setView] = useState<'lernen' | 'liste'>('lernen')
  const [session, setSession] = useState<Session>()
  const [result, setResult] = useState<Result>()
  const [newToday, setNewToday] = useState(0)
  const [hoeren, setHoeren] = useState(false)
  const cardsArr = useLiveQuery(() => db.cards.where('kind').equals('vokabel').toArray())
  const stored = useLiveQuery(() => db.settings.get('me'))
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored }

  // Neu berechnen, sobald eine Karte von heute fällig wird (z. B. „Nochmal“ nach 10 Min) oder die App wieder sichtbar ist
  const [tick, setTick] = useState(0)

  useEffect(() => { loadData().then(setData) }, [])
  useEffect(() => { countNewToday().then(setNewToday) }, [cardsArr])
  useEffect(() => {
    const sichtbar = () => { if (document.visibilityState === 'visible') setTick((t) => t + 1) }
    document.addEventListener('visibilitychange', sichtbar)
    return () => document.removeEventListener('visibilitychange', sichtbar)
  }, [])

  const cards = useMemo(() => new Map((cardsArr ?? []).map((c) => [c.refId, c])), [cardsArr])
  const tp = useMemo(
    () => (data && cardsArr
      ? tagesplan(data.words, cardsArr, settings.newPerDay, newToday, Date.now(), settings.neueNachWiederholungen)
      : undefined),
    // tick: neu rechnen, wenn sich die Uhrzeit weiterbewegt hat (Date.now() oben)
    [data, cardsArr, settings.newPerDay, newToday, settings.neueNachWiederholungen, tick], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const plan = tp?.queue ?? []
  const naechste = tp?.spaeter[0]?.card?.due

  useEffect(() => {
    if (!naechste) return
    const t = setTimeout(() => setTick((x) => x + 1), Math.min(Math.max(0, naechste - Date.now()) + 500, 3_600_000))
    return () => clearTimeout(t)
  }, [naechste])

  if (!data || !cardsArr || !tp) return <p className="text-leise">Wörter werden geladen …</p>

  const start = (queue: QueueItem[] = plan) => {
    setResult(undefined)
    setSession({ queue, idx: 0, before: learnedIds(cardsArr), started: Date.now(), reviewed: 0, good: 0, known: 0, vorher: {}, max: 0 })
  }

  /** Tageslimit für neue Wörter in 5er-Schritten (0–60, wie der Regler in den Einstellungen) */
  const limitAendern = (richtung: 1 | -1) => {
    const n = settings.newPerDay
    const neu = richtung > 0 ? Math.floor(n / 5) * 5 + 5 : Math.ceil(n / 5) * 5 - 5
    void setzeEinstellung({ newPerDay: Math.min(60, Math.max(0, neu)) })
  }

  const finish = async (s: Session) => {
    const after = learnedIds(await db.cards.toArray())
    const reached = newlyReached(data.words, s.before, after)
    if (reached.situationen.length || reached.medien.length) setTimeout(() => unlockSound(settings), 300)
    setSession(undefined)
    setResult({ session: s, ...reached })
    setTimeout(sammeln, 250)
  }

  if (hoeren) return <Hoermodus data={data} cards={cardsArr} settings={settings} onClose={() => setHoeren(false)} />

  if (session) {
    return <Lernen data={data} session={session} settings={settings}
      onUpdate={setSession} onFinish={finish} onCancel={() => finish(session)} />
  }

  const gesperrt = tp.wartend.length > 0
  const naechstes = (plan.find((q) => !q.card) ?? tp.wartend[0])?.word
  const learned = learnedIds(cardsArr)
  const nextGoal = situationStatus(data.words, learned).filter((x) => !x.ready).sort((a, b) => b.pct - a.pct)[0]
  const begleiter = ALLE_BELOHNUNGEN.find((b) => b.id === settings.companion) ?? MINOU
  const ersterStart = !settings.begruesst && !cardsArr.length
  const morgen = cardsArr.filter((c) => !istFaellig(c) && c.due < naechsterTag(Date.now(), 2)).length
  const losGehts = () => { if (!settings.begruesst) void setzeEinstellung({ begruesst: true }); start() }

  return (
    <section className="space-y-4">
      <Titel de="Vokabeln" fr="les mots" />

      <div className="grid grid-cols-2 gap-1 rounded-[14px] bg-blatt-2 p-1">
        {(['lernen', 'liste'] as const).map((v) => (
          <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`min-h-11 rounded-[11px] ${view === v ? 'bg-blatt font-bold text-akzent' : 'text-leise'}`}>
            {v === 'lernen' ? 'Lernen' : 'Wortliste'}
          </button>
        ))}
      </div>

      {view === 'liste' ? <WortListe data={data} cards={cards} settings={settings} /> : ersterStart ? (
        <Willkommen settings={settings} onStart={losGehts} />
      ) : (
        <>
          {result && <Ergebnis result={result} />}

          <div className={`heft heft-ruhig overflow-hidden rounded-[8px] ${!plan.length && !gesperrt ? 'pt-[38px]' : 'pt-[6px]'} pr-4 pb-7 pl-[calc(var(--rand)+12px)] shadow-[0_1px_0_color-mix(in_srgb,var(--tinte)_12%,transparent)]`}>
            {!plan.length && !gesperrt && (
              <div className="pb-8">
                <p className="text-2xl leading-8 font-bold">Für heute ist alles geschafft.</p>
                <p className="leading-8 text-leise">{morgen > 0 ? `Bis morgen warten ${morgen} ${morgen === 1 ? 'Wiederholung' : 'Wiederholungen'}.` : 'Morgen geht es weiter.'} Mehr Lust? Mit + kommen neue Wörter dazu.</p>
              </div>
            )}
            <div className="flex h-16 items-end gap-2 leading-8"><Zahl n={tp.faellig} />{tp.faellig === 1 ? 'Wiederholung' : 'Wiederholungen'}</div>
            <NeueWoerter n={gesperrt ? tp.wartend.length : tp.neu} limit={settings.newPerDay} gesperrt={gesperrt} onMinus={() => limitAendern(-1)} onPlus={() => limitAendern(1)} />
            {gesperrt && (
              <p className="leading-8">
                Die neuen Wörter kommen, sobald keine Wiederholung mehr offen ist.
                {tp.spaeter.length > 0 && naechste && ` Noch ${tp.spaeter.length} ${tp.spaeter.length === 1 ? 'Karte kommt' : 'Karten kommen'} heute wieder, die nächste um ${new Date(naechste).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr.`}
              </p>
            )}
            {naechstes && (tp.neu > 0 || gesperrt) && <p className="leading-8 font-semibold">{lektionName(naechstes)}</p>}
            {plan.length > 0 && <button onClick={losGehts} className="knopf-haupt mt-3 min-h-14 w-full text-lg">{gesperrt ? 'Wiederholungen starten' : 'Lernen starten'}</button>}
            {!plan.length && gesperrt && tp.spaeter.length > 0 && (
              <button onClick={() => start(tp.spaeter)} className="knopf-haupt mt-3 min-h-14 w-full text-lg">Jetzt schon wiederholen ({tp.spaeter.length})</button>
            )}
          </div>

          <Heute />

          <div className="blatt zeilen">
            <button onClick={() => setHoeren(true)} className="flex w-full items-center gap-4 p-4 text-left">
              <Headphones size={28} className="shrink-0 text-akzent" />
              <span className="min-w-0 flex-1"><span className="block font-bold">Hörmodus</span><span className="block text-sm text-leise">Läuft von allein, zum Beispiel beim Kochen: Wort, Bedeutung, Satz zum Nachsprechen.</span></span>
              <ChevronRight size={20} className="text-leise" />
            </button>
            <Link to="/ziele" className="flex items-center gap-4 p-4">
              <span className="text-3xl" title={begleiter.name} aria-hidden>{begleiter.icon}</span>
              <span className="min-w-0 flex-1"><span className="block font-bold">{nextGoal ? `Nächstes Ziel: ${nextGoal.s.title}` : 'Alle Ziele erreicht'}</span>
                <span className="block text-sm text-leise">{nextGoal && `${nextGoal.pct} % geschafft, `}{learned.size} von {data.words.length} Wörtern gelernt</span></span>
              <ChevronRight size={20} className="text-leise" />
            </Link>
          </div>
          <AufsHandy gelernt={learned.size} />
        </>
      )}
    </section>
  )
}

/** Erster Start: kurze Begrüßung, Tagesziel, Stimme testen, los. */
function Willkommen({ settings, onStart }: { settings: Settings; onStart: () => void }) {
  return (
    <div className="space-y-4">
      <div className="heft h-32 overflow-hidden rounded-[8px] pt-[50px] pl-[calc(var(--rand)+12px)]">
        <p lang="fr" className="font-hand text-3xl leading-[64px] text-akzent">Bonjour !</p>
      </div>
      <div className="blatt space-y-4 p-4">
        <p className="text-lg">Hier lernst du Französisch in kleinen Portionen: zuerst alles für die Reise, dann den Alltag.</p>
        <div>
          <p className="font-bold">Wie viele neue Wörter am Tag?</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {[5, 10, 15, 20].map((n) => (
              <button key={n} aria-pressed={settings.newPerDay === n} onClick={() => void setzeEinstellung({ newPerDay: n, dailyGoal: n * 2 })}
                className={`knopf min-h-14 text-xl ${settings.newPerDay === n ? 'bg-akzent text-auf-akzent' : 'bg-blatt-2'}`}>{n}</button>
            ))}
          </div>
          <p className="mt-2 text-sm text-leise">Rund {settings.newPerDay} Minuten am Tag. Du kannst das jederzeit ändern.</p>
        </div>
        <StimmeTesten volume={settings.volume} />
        <IphoneTipp />
        <button onClick={onStart} className="knopf-haupt min-h-16 w-full text-xl">Erste Lektion starten</button>
      </div>
    </div>
  )
}

const istApp = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

/** iPhone: Der Startbildschirm hat einen eigenen Speicher, und Safari räumt nach einer Woche Pause auf – deshalb zuerst ablegen. */
function IphoneTipp() {
  if (plattform() !== 'iphone' || istApp()) return null
  return (
    <p className="rounded-[12px] bg-gold-flaeche/20 p-3 text-sm">
      <Share size={16} className="mr-1 inline" /><b>Am besten zuerst:</b> unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“ und die App von dort öffnen.
      So bleibt dein Fortschritt sicher gespeichert, und alles geht auch ohne Internet.
    </p>
  )
}

/** Angebot, die App auf den Startbildschirm zu legen (Android: direkt installieren). */
let installieren: (Event & { prompt: () => Promise<unknown> }) | undefined
if (typeof window !== 'undefined') window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installieren = e as typeof installieren })
function AufsHandy({ gelernt }: { gelernt: number }) {
  const [weg, setWeg] = useState(false)
  if (weg || !gelernt || istApp()) return null
  if (plattform() === 'iphone') return <IphoneTipp />
  if (!installieren) return null
  return <button onClick={() => { void installieren?.prompt(); installieren = undefined; setWeg(true) }} className="knopf-rand w-full">Als App auf den Startbildschirm legen</button>
}

const Zahl = ({ n, blau, blass }: { n: number; blau?: boolean; blass?: boolean }) => (
  <span className={`min-w-[2ch] text-5xl leading-10 font-extrabold tabular-nums ${blau ? 'text-akzent' : ''} ${blass ? 'opacity-50' : ''}`}>{n}</span>
)

/** Neue Wörter mit − und + daneben: ändert das Tageslimit direkt hier. */
function NeueWoerter({ n, limit, gesperrt, onMinus, onPlus }: { n: number; limit: number; gesperrt: boolean; onMinus: () => void; onPlus: () => void }) {
  const knopf = 'knopf min-h-11 min-w-11 shrink-0 bg-blatt-2 px-0 text-akzent'
  return (
    <>
      <div className="flex h-16 items-end gap-2 leading-8">
        <Zahl n={n} blau blass={gesperrt} />
        <span className="min-w-0 flex-1">{gesperrt && <Lock size={14} className="mr-1 inline" />}{n === 1 ? 'neues Wort' : 'neue Wörter'}</span>
        <span className="flex gap-1.5">
          <button onClick={onMinus} disabled={limit <= 0} className={knopf} aria-label="Weniger neue Wörter pro Tag"><Minus size={20} /></button>
          <button onClick={onPlus} disabled={limit >= 60} className={knopf} aria-label="Mehr neue Wörter pro Tag"><Plus size={20} /></button>
        </span>
      </div>
      <p className="text-sm leading-8 text-leise">Höchstens {limit} neue am Tag</p>
    </>
  )
}

function Ergebnis({ result: { session: s, situationen, medien } }: { result: Result }) {
  const min = Math.max(1, Math.round((Date.now() - s.started) / 60_000))
  return (
    <div className="blatt pop-in space-y-3 p-4">
      <p><span lang="fr" className="font-hand text-xl leading-loose text-richtig">Bien joué !</span><br />
        {s.reviewed} {s.reviewed === 1 ? 'Karte' : 'Karten'} in {min} {min === 1 ? 'Minute' : 'Minuten'}, {s.reviewed ? Math.round((100 * s.good) / s.reviewed) : 0} % gewusst{s.known > 0 && `, ${s.known} schon gekannt`}.</p>
      {situationen.map((x) => <div key={x.id} className="rounded-[12px] bg-richtig/15 p-3"><b>Das kannst du jetzt: {x.title}</b><div className="text-sm">{x.canDo}</div></div>)}
      {medien.map((m) => <a key={m.id} href={m.url} target="_blank" rel="noreferrer" className="block rounded-[12px] bg-gold-flaeche/20 p-3"><b>Freigeschaltet: {m.title}</b><div className="text-sm">{m.note}</div></a>)}
      <Link to="/quiz" className="knopf-rand w-full">Weiter mit dem Quiz</Link>
    </div>
  )
}

/** Vorderseite: lange Wörter kleiner und schmaler, damit nichts übersteht. Der Abstand oben setzt die Schrift genau auf die Heftlinie. */
const wortGroesse = (text: string) => {
  const l = Math.max(...text.split(/[\s-]/).map((x) => x.length))
  return l <= 7 && text.length <= 12 ? 'pt-[109px] text-[3.4rem]' : l <= 10 ? 'pt-[112px] text-[2.75rem]' : l <= 13 ? 'pt-[114px] text-[2.35rem] font-stretch-[88%]' : 'pt-[116px] text-[1.95rem] font-stretch-[80%]'
}

function Lernen({ data, session, settings, onUpdate, onFinish, onCancel }: {
  data: LearnData
  session: Session
  settings: Settings
  onUpdate: (s: Session) => void
  onFinish: (s: Session) => void
  onCancel: () => void
}) {
  const item = session.queue[session.idx]
  const [flipped, setFlipped] = useState(false)
  const [skipType, setSkipType] = useState(false)
  const [busy, setBusy] = useState(false)
  const [verb, setVerb] = useState(false)
  const [lautHilfe, setLautHilfe] = useState(false)
  const [shadow, setShadow] = useState(false)
  const shownAt = useRef(Date.now())
  const aktuell = useRef(session.idx) // damit ein verzögerter Satz nicht zur nächsten Karte spricht
  aktuell.current = session.idx
  // Wischen auf der Karte (eine Hand): vorne → umdrehen; hinten → rechts = Gut, links = Nochmal
  const touch = useRef<{ x: number; y: number } | null>(null)
  const wischte = useRef(false)
  const onTouchStart = (e: TouchEvent) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    wischte.current = false
  }
  const sfx = { volume: settings.volume, muted: settings.muted }

  useEffect(() => { setFlipped(false); setSkipType(!settings.typewriter); shownAt.current = Date.now() }, [session.idx, settings.typewriter])

  const satzVorne = settings.vorderseite === 'satz'

  // Beim Zeigen der Karte: das Wort aussprechen, damit Klang und Schriftbild zusammen hängen bleiben.
  // (Mit Satz auf der Vorderseite: erst das Wort, dann der Satz.)
  useEffect(() => {
    if (!item || !settings.autoplayAudio || settings.muted) return
    const s = satzVorne ? data.sentences.get(item.word.sentenceIds[0]) : undefined
    const t = setTimeout(() => speak(mitArtikel(item.word), {
      volume: settings.volume,
      onEnd: s ? () => setTimeout(() => speak(s.fr, { volume: settings.volume }), 350) : undefined,
    }), 350)
    return () => { clearTimeout(t); stopSpeaking() }
  }, [session.idx]) // eslint-disable-line react-hooks/exhaustive-deps

  const flip = useCallback(() => {
    if (flipped) { setSkipType(true); return }
    setFlipped(true)
    flipSound(sfx)
    vibrate(settings.vibration)
    // Rückseite: den Beispielsatz vorlesen (das Wort lief schon vorne)
    const s = data.sentences.get(item.word.sentenceIds[0])
    if (settings.autoplayAudio && !settings.muted) {
      const nr = session.idx
      setTimeout(() => { if (nr === aktuell.current) speak(s ? s.fr : mitArtikel(item.word), { volume: settings.volume }) }, 450)
    }
  }, [flipped, item, settings]) // eslint-disable-line react-hooks/exhaustive-deps

  const advance = useCallback((next: Session) => {
    next = { ...next, max: Math.max(next.max, next.idx) }
    if (next.idx >= next.queue.length) onFinish(next)
    else onUpdate(next)
  }, [onFinish, onUpdate])

  /**
   * Vor dem Bewerten: Stand vor der ersten Bewertung dieser Position merken – oder, wenn der Nutzer
   * zurückgesprungen ist, diesen Stand wiederherstellen, damit die neue Bewertung die alte ersetzt.
   */
  const vorbereiten = async () => {
    const id = `vokabel:${item.word.id}`
    const nochmal = session.idx in session.vorher
    if (nochmal) {
      const alt = session.vorher[session.idx]
      if (alt) await db.cards.put(alt); else await db.cards.delete(id)
    }
    const card = nochmal ? session.vorher[session.idx] ?? undefined : await db.cards.get(id)
    // Wiederholung, die die alte Bewertung hinten angehängt hat, wieder entfernen
    const queue = nochmal
      ? session.queue.filter((q, i) => i <= session.max || q.word.id !== item.word.id)
      : [...session.queue]
    const vorher = nochmal ? session.vorher : { ...session.vorher, [session.idx]: card ?? null }
    return { card: card ?? (nochmal ? undefined : item.card), nochmal, queue, vorher }
  }

  const zurueck = () => { if (session.idx > 0 && !busy) onUpdate({ ...session, idx: session.idx - 1 }) }
  const vor = () => { if (session.idx < session.max && !busy) onUpdate({ ...session, idx: session.idx + 1 }) }

  const answer = useCallback(async (grade: Grade) => {
    if (busy || !flipped) return
    setBusy(true)
    try {
      const now = Date.now()
      const { card, nochmal, queue, vorher } = await vorbereiten()
      const state = await rate(item.word, card, grade, now - shownAt.current)
      rateSound(grade, sfx)
      if (!nochmal) void belohnen(grade >= Rating.Good ? XP.karteGut : grade === Rating.Hard ? XP.karteSchwer : XP.karteNochmal, { dailyGoal: settings.dailyGoal })
      // Lernschritte (< 1 Std) kommen in dieser Einheit noch einmal
      if (state.due - now < 60 * 60_000) queue.push({ word: item.word, card: state })
      advance({
        ...session, queue, vorher, idx: session.idx + 1,
        reviewed: session.reviewed + (nochmal ? 0 : 1), good: session.good + (!nochmal && grade >= Rating.Good ? 1 : 0),
      })
    } catch (e) {
      console.error('Bewertung fehlgeschlagen', e)
      alert(`Die Bewertung wurde nicht gespeichert: ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }, [busy, flipped, item, session, advance]) // eslint-disable-line react-hooks/exhaustive-deps

  const known = useCallback(async () => {
    if (busy) return
    setBusy(true)
    try {
      const { nochmal, queue, vorher } = await vorbereiten()
      await markKnown(item.word)
      rateSound(Rating.Easy, sfx)
      if (!nochmal) void belohnen(XP.kennIchSchon, { dailyGoal: settings.dailyGoal })
      advance({ ...session, queue, vorher, idx: session.idx + 1, known: session.known + (nochmal ? 0 : 1) })
    } catch (e) {
      console.error('Kenn ich schon fehlgeschlagen', e)
      alert(`Das wurde nicht gespeichert: ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }, [busy, item, session, advance]) // eslint-disable-line react-hooks/exhaustive-deps

  const onTouchEnd = (e: TouchEvent) => {
    const t = touch.current
    touch.current = null
    if (!t || !settings.grosseKnoepfe) return
    const dx = e.changedTouches[0].clientX - t.x
    const dy = e.changedTouches[0].clientY - t.y
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    wischte.current = true
    setTimeout(() => { wischte.current = false }, 400)
    if (!flipped) flip()
    else void answer(dx > 0 ? Rating.Good : Rating.Again)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || document.body.dataset.modal) return
      if (e.key === ' ' || e.key === 'Enter') {
        if ((e.target as Element | null)?.closest?.('button, a')) return // der Knopf selbst ist gemeint
        e.preventDefault(); flip()
      }
      else if (flipped && ['1', '2', '3', '4'].includes(e.key)) void answer(+e.key as Grade)
      else if (e.key.toLowerCase() === 'k') void known()
      else if (e.key === 'ArrowLeft') zurueck()
      else if (e.key === 'ArrowRight') vor()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flip, answer, known, flipped, session, busy]) // eslint-disable-line react-hooks/exhaustive-deps

  const intervals = useMemo(() => previewIntervals(item?.card), [item])
  if (!item) return null
  const { word } = item
  const sentence = data.sentences.get(word.sentenceIds[0])
  const isNew = !item.card
  const v = data.verben.get(word.id)
  const formen = word.pos === 'Adjektiv' && word.formen?.f && word.formen.f !== word.surface ? `weiblich: ${word.formen.f}` : undefined
  const muster = settings.cardPattern && MUSTER_CSS[settings.cardPattern]
  const knopf = (g: Grade, gross: boolean) => {
    const b = BUTTONS.find((x) => x.grade === g)!
    return (
      <button key={g} disabled={busy} onClick={() => answer(g)} className={`knopf ${gross ? 'min-h-18 flex-col gap-0 text-xl' : 'min-h-11 text-sm'} ${b.cls}`}>
        <span className="font-bold">{b.label}</span><span className={`font-normal ${gross ? 'text-sm' : 'text-xs'}`}>{intervals[g - 1]}</span>
      </button>
    )
  }

  return (
    <section className="space-y-3">
      <UebungsKopf i={session.idx} n={session.queue.length} onQuit={onCancel} zurueck={zurueck} zurueckAus={busy || session.idx === 0} vor={session.idx < session.max ? vor : undefined} />
      {session.idx in session.vorher && <p className="text-center text-sm text-leise">Schon bewertet. Neu bewerten ersetzt es.</p>}

      <div className="flip-scene" onClick={() => { if (!wischte.current) flip() }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className={`flip-card cursor-pointer select-none ${flipped ? 'is-flipped' : ''}`}>
          {/* Vorderseite: nur das Wort. Die Aussprache läuft dazu. */}
          <div aria-hidden={flipped} inert={flipped} className={`flip-face relative flex min-h-[clamp(16rem,calc(100dvh-20rem),26rem)] flex-col overflow-hidden rounded-[8px] ${muster ? 'bg-blatt' : 'heft'}`}
            style={muster ? { background: `${muster('color-mix(in srgb, var(--akzent) 14%, transparent)')}, var(--blatt)` } : undefined}>
            {!muster && <span lang="de" className="absolute top-8 left-0 w-(--rand) text-center font-hand text-[0.62rem] leading-8 text-weiblich">{isNew ? 'neu' : ''}</span>}
            <div className={`flex flex-1 flex-col justify-start pr-3 pb-3 ${muster ? 'pl-6' : 'pl-[calc(var(--rand)+12px)]'}`}>
              <div className={`leading-[64px] font-extrabold tracking-tight text-balance ${satzVorne ? 'pt-[83px] text-[2.2rem]' : wortGroesse(mitArtikel(word))}`}><ArtikelWort w={word} /></div>
              {satzVorne && sentence && <div className="mt-2 rounded-lg bg-blatt/90"><SentenceText sentence={sentence} className="text-xl" /></div>}
              <div className="mt-5"><PlayButtons text={mitArtikel(word)} volume={settings.volume} /></div>
              <div className="mt-auto pt-4 text-right text-sm text-leise"><span className="rounded bg-blatt px-1.5 py-0.5">{isNew ? lektionName(word) : 'Wiederholung'}</span></div>
            </div>
          </div>

          {/* Rückseite */}
          <div aria-hidden={!flipped} inert={!flipped} className="flip-face flip-back flex flex-col overflow-hidden rounded-[8px] bg-blatt">
            <div className="heft heft-ruhig relative pt-[38px] pr-3 pb-[26px] pl-[calc(var(--rand)+12px)]">
              {settings.emoji && word.emoji && <span className="absolute top-8 left-0 w-(--rand) text-center text-2xl leading-8 sm:text-3xl" aria-hidden>{word.emoji}</span>}
              <div className="absolute top-3 right-3"><PlayButtons text={mitArtikel(word)} size="sm" volume={settings.volume} /></div>
              <div className={`pr-24 leading-8 font-bold [overflow-wrap:anywhere] ${mitArtikel(word).length > 12 ? 'text-[1.35rem]' : 'text-[1.75rem]'}`}><ArtikelWort w={word} /></div>
              <div className="leading-8 text-leise">
                {settings.lautschrift && word.laut && <button onClick={(e) => { e.stopPropagation(); setLautHilfe(true) }} className="relative mr-2 after:absolute after:inset-x-0 after:-inset-y-1.5" aria-label="Lautschrift erklären"><Laut>{word.laut}</Laut></button>}
                <span className="text-sm">{artText(word)}{formen && `, ${formen}`}</span>
              </div>
              <div className="min-h-8 text-2xl leading-8 font-bold text-akzent">
                <Typewriter text={word.meaningsDe.join(', ')} active={flipped} skip={skipType} onTick={settings.typewriter ? () => tickSound(sfx) : undefined} />
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-3 border-t border-linie p-4">
            {sentence && (
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <SentenceText sentence={sentence} className="text-xl" />
                  {settings.lautschrift && sentence.laut && <Laut className="block text-sm text-leise">{sentence.laut}</Laut>}
                  <div className="pt-1 text-leise">{sentence.de}</div>
                </div>
                <PlayButtons text={sentence.fr} size="sm" volume={settings.volume} />
              </div>
            )}
            {sentence?.grammar && <p className="flex gap-2 text-sm"><Lightbulb size={18} className="mt-0.5 shrink-0 text-gold" />{sentence.grammar}</p>}
            <div className="mt-auto flex flex-wrap gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
              {v && <Chip onClick={() => setVerb(true)}><TableProperties size={16} /> Formen</Chip>}
              {sentence && <Chip onClick={() => setShadow(true)}><Mic size={16} /> Nachsprechen</Chip>}
              <Chip an={settings.lautschrift} onClick={() => void setzeEinstellung({ lautschrift: !settings.lautschrift })}><Captions size={16} /> Lautschrift</Chip>
              <a href={`https://youglish.com/pronounce/${encodeURIComponent(word.surface.replace('’', "'"))}/french`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-blatt-2 px-3 text-sm font-semibold">In Videos <ExternalLink size={14} /></a>
            </div>
            </div>
          </div>
        </div>
      </div>

      {shadow && sentence && <ShadowFenster s={sentence} settings={settings} onClose={() => setShadow(false)} />}
      {verb && v && <VerbFenster v={v} settings={settings} onClose={() => setVerb(false)} />}
      {lautHilfe && <LautHilfe onClose={() => setLautHilfe(false)} />}

      {flipped ? (
        <div className="space-y-2">
          {!session.before.size && session.reviewed < 3 && <p className="text-center text-sm">Neu für dich? <b>Nochmal</b> – dann kommt es gleich wieder. Gemerkt? <b>Gut</b>.</p>}
          {settings.grosseKnoepfe ? (
            <>
              <div className="grid grid-cols-2 gap-2">{knopf(Rating.Hard, false)}{knopf(Rating.Easy, false)}</div>
              <div className="grid grid-cols-2 gap-2">{knopf(Rating.Again, true)}{knopf(Rating.Good, true)}</div>
            </>
          ) : <div className="grid grid-cols-4 gap-2">{BUTTONS.map((b) => <button key={b.grade} disabled={busy} onClick={() => answer(b.grade)} className={`knopf min-h-14 flex-col gap-0 px-1 ${b.cls}`}><span className="font-bold">{b.label}</span><span className="text-xs font-normal">{intervals[b.grade - 1]}</span></button>)}</div>}
          <button onClick={known} disabled={busy} className="knopf min-h-11 w-full text-richtig">Kenn ich schon <span className="text-sm font-normal text-leise">{isNew ? 'nächste Kontrolle in 7 Tagen' : 'kommt erst in 6 Monaten wieder'}</span></button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button onClick={known} disabled={busy} className="knopf-leise min-h-18 w-28 px-2 text-sm">Kenn ich schon</button>
          <button onClick={flip} className="knopf-haupt min-h-18 flex-1 text-xl">Umdrehen</button>
        </div>
      )}
      <p className="hidden text-center text-sm text-leise md:block">Leertaste: umdrehen, 1 bis 4: bewerten, K: kenn ich schon</p>
      {settings.grosseKnoepfe && flipped && session.reviewed < 6 && <p className="text-center text-sm text-leise md:hidden">Du kannst auch wischen: rechts Gut, links Nochmal.</p>}
    </section>
  )
}

const Chip = ({ children, onClick, an }: { children: React.ReactNode; onClick: () => void; an?: boolean }) => (
  <button type="button" onClick={onClick} aria-pressed={an} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold active:scale-95 ${an === false ? 'bg-blatt-2 text-leise line-through' : 'bg-blatt-2'}`}>{children}</button>
)
