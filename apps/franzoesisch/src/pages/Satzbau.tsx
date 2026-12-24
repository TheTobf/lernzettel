import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, ChevronDown, Lightbulb, X } from 'lucide-react'
import { loadData, type LearnData } from '../data'
import { db } from '../db'
import { speak } from '../audio'
import { isLearned } from '../srs'
import { artikelAufgabe, beispiele, mischen, ordnenSaetze, ordnungRichtig, type ArtikelAufgabe } from '../satzbau'
import { shuffle, verdict } from '../quiz'
import { GRAMMATIK } from '../content/grammatik'
import { correctSound, unlockSound, vibrate, wrongSound } from '../sfx'
import { DEFAULT_SETTINGS, type Sentence, type Settings } from '../types'
import { belohnen, sammeln, zaehleAktivitaet, XP } from '../motivation'
import SentenceText, { Legende } from '../components/SentenceText'
import PlayButtons from '../components/PlayButtons'
import { ShadowRunde } from '../components/Shadowing'
import Automodus from '../components/Automodus'
import { Laut, Leer, Titel, UebungsKopf } from '../components/Bausteine'
import { shadowSaetze } from '../shadowing'
import { kannBefehle } from '../sprachbefehl'

type Tab = 'ordnen' | 'artikel' | 'sprechen' | 'grammatik'
const RUNDE = 8
const TABS: [Tab, string][] = [['ordnen', 'Sätze bauen'], ['artikel', 'Artikel'], ['sprechen', 'Nachsprechen'], ['grammatik', 'Grammatik']]

export default function Satzbau() {
  const [data, setData] = useState<LearnData>()
  const [tab, setTab] = useState<Tab>('ordnen')
  const [runde, setRunde] = useState<Sentence[]>()
  const [auto, setAuto] = useState(false)
  const [ergebnis, setErgebnis] = useState<{ right: number; total: number }>()
  const cards = useLiveQuery(() => db.cards.where('kind').equals('vokabel').toArray())
  const stored = useLiveQuery(() => db.settings.get('me'))
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored }
  useEffect(() => { loadData().then(setData) }, [])

  const learned = useMemo(() => new Set((cards ?? []).filter(isLearned).map((c) => c.refId)), [cards])
  const sentences = useMemo(() => (data ? [...data.sentences.values()] : []), [data])
  if (!data || !cards) return <p className="text-leise">Wird geladen …</p>

  const poolOrdnen = ordnenSaetze(sentences, learned)
  const poolArtikel = sentences.filter((s) => learned.has(s.wordId) && artikelAufgabe(s))
  const pool = tab === 'ordnen' ? poolOrdnen : poolArtikel

  const start = () => {
    setErgebnis(undefined)
    setAuto(false)
    setRunde(tab === 'sprechen'
      ? shadowSaetze(data.words, data.sentences, learned, RUNDE)
      : shuffle(pool).slice(0, RUNDE))
  }
  const startAuto = () => {
    setErgebnis(undefined)
    setAuto(true)
    setRunde(shadowSaetze(data.words, data.sentences, learned, 60)) // Vorrat, läuft reihum
  }
  const fertig = (r: { right: number; total: number }) => {
    setRunde(undefined); setAuto(false); setErgebnis(r); setTimeout(sammeln, 250)
    if (r.total && r.right === r.total) unlockSound(settings)
  }

  if (runde) {
    if (tab === 'sprechen') {
      return auto
        ? <Automodus vorrat={runde} settings={settings} onDone={fertig} />
        : <ShadowRunde runde={runde} settings={settings} onDone={fertig} />
    }
    return tab === 'ordnen'
      ? <Ordnen runde={runde} settings={settings} onDone={fertig} />
      : <Artikel runde={runde} settings={settings} onDone={fertig} />
  }

  return (
    <section className="space-y-4">
      <Titel de="Sätze" fr="les phrases" />
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {TABS.map(([id, label]) => (
          <button key={id} onClick={() => { setTab(id); setErgebnis(undefined) }} aria-pressed={tab === id} className={`knopf min-h-11 shrink-0 px-3.5 ${tab === id ? 'bg-akzent text-auf-akzent' : 'bg-blatt-2'}`}>{label}</button>
        ))}
      </div>
      {ergebnis && ergebnis.total > 0 && (
        <div className="blatt pop-in p-4"><span lang="fr" className="font-hand text-2xl leading-loose text-richtig">{verdict(ergebnis).fr}</span><br /><b>{ergebnis.right} von {ergebnis.total}</b> {tab === 'sprechen' ? 'Sätze haben gepasst.' : 'richtig.'}</div>
      )}
      {tab === 'grammatik' ? <Grammatik data={data} learned={learned} settings={settings} /> : tab === 'sprechen' ? (
        <>
          <div className="blatt space-y-3 p-5">
            <p>Hör den Satz und sprich ihn gleich nach – mit derselben Melodie. Danach hörst du Vorlage und dich direkt hintereinander.</p>
            <p className="text-sm text-leise">{RUNDE} Sätze {learned.size ? 'aus deinen gelernten Wörtern' : 'aus dem Reise-Block'}. Die Aufnahmen bleiben auf diesem Gerät und verschwinden nach der Runde.</p>
            <button onClick={start} className="knopf-haupt min-h-14 w-full text-lg">Runde starten</button>
          </div>
          <div className="blatt space-y-3 p-5">
            <div className="text-lg font-bold">Von allein</div>
            <p>Läuft freihändig: Satz hören, nachsprechen, vergleichen. Dann {kannBefehle() ? 'sagst' : 'tippst'} du „passt“, „fast“ oder „nochmal“. {kannBefehle() ? '„Stopp“ oder ein Tipp auf den Bildschirm hält an.' : 'Ein Tipp auf den Bildschirm hält an.'}</p>
            {kannBefehle() && <p className="text-sm text-leise">Die Sprachbefehle erkennt der Browser über das Internet. Deine Nachsprech-Aufnahmen bleiben auf dem Gerät.</p>}
            {settings.muted && <p className="font-semibold text-gold">Der Ton ist in den Einstellungen ausgeschaltet.</p>}
            <button onClick={startAuto} className="knopf-rand min-h-14 w-full text-lg">Starten</button>
          </div>
        </>
      ) : pool.length >= 3 ? (
        <div className="blatt space-y-3 p-5">
          <p>{tab === 'ordnen' ? 'Bring die Wörter in die richtige Reihenfolge. Fast immer gilt: Person, Verb, Rest.' : 'Setz den passenden Artikel ein: le oder la, un oder une, du oder de la …'}</p>
          <p className="text-sm text-leise">{pool.length} Sätze aus deinen gelernten Wörtern</p>
          <button onClick={start} className="knopf-haupt min-h-14 w-full text-lg">Runde starten</button>
        </div>
      ) : (
        <Leer><p>Hier übst du mit Sätzen aus deinen gelernten Wörtern. Nach der ersten Lektion geht es los.</p><Link to="/vokabeln" className="knopf-haupt">Zu den Vokabeln</Link></Leer>
      )}
    </section>
  )
}

function Aufloesung({ s, ok, warum, settings }: { s: Sentence; ok: boolean; warum?: string; settings: Settings }) {
  return (
    <div className={`pop-in space-y-2 rounded-[12px] p-3 ${ok ? 'bg-richtig/15' : 'bg-falsch/10'}`}>
      <div className="flex items-center gap-1.5 font-bold">{ok ? <><Check size={20} className="text-richtig" /> Richtig</> : <><X size={20} className="text-falsch" /> So ist es richtig:</>}</div>
      <div className="flex items-start gap-2">
        <div className="flex-1"><SentenceText sentence={s} roles={!warum} className="text-xl" />{settings.lautschrift && <Laut className="block text-sm text-leise">{s.laut}</Laut>}</div>
        <PlayButtons text={s.fr} size="sm" volume={settings.volume} />
      </div>
      {(warum || s.grammar) && <p className="flex gap-2 text-sm"><Lightbulb size={18} className="mt-0.5 shrink-0 text-gold" />{warum ?? s.grammar}</p>}
      {!warum && <Legende />}
    </div>
  )
}

function Ordnen({ runde, settings, onDone }: { runde: Sentence[]; settings: Settings; onDone: (r: { right: number; total: number }) => void }) {
  const [i, setI] = useState(0)
  const [right, setRight] = useState(0)
  const s = runde[i]
  const kacheln = useMemo(() => mischen(s.chunks).map((text, k) => ({ text, k })), [s])
  const [gelegt, setGelegt] = useState<number[]>([])
  const [ok, setOk] = useState<boolean>()
  const sfx = { volume: settings.volume, muted: settings.muted }
  const legen = (k: number) => {
    setGelegt([...gelegt, k])
    if (!settings.muted) speak(kacheln[k].text, { volume: settings.volume })
  }

  const pruefen = () => {
    const r = ordnungRichtig(gelegt.map((k) => kacheln[k].text), s)
    setOk(r)
    void zaehleAktivitaet().then(() => belohnen(r ? XP.satzRichtig : XP.satzFalsch, { dailyGoal: settings.dailyGoal }))
    if (r) { setRight((x) => x + 1); correctSound(right + 1, sfx); vibrate(settings.vibration) } else { wrongSound(sfx); vibrate(settings.vibration, [30, 40, 30]) }
    if (!settings.muted) setTimeout(() => speak(s.fr, { volume: settings.volume }), 300)
  }
  // Zurücksetzen im selben Schritt wie der Satzwechsel – sonst zeigt ein Zwischenbild
  // die Kacheln des alten Satzes mit den Teilen des neuen (Absturz bei weniger Teilen).
  const weiter = () => {
    if (i + 1 >= runde.length) return onDone({ right, total: runde.length })
    setGelegt([]); setOk(undefined); setI(i + 1)
  }

  return (
    <section className="space-y-4">
      <UebungsKopf i={i} n={runde.length} onQuit={() => onDone({ right, total: i })} />
      <div className="blatt space-y-4 p-5">
        <div className="text-sm text-leise">Bau den Satz:</div>
        <div className="text-xl font-semibold">{s.de}</div>
        <div className="flex min-h-18 flex-wrap items-center gap-2 border-b-2 border-(--heft-stark) pb-2">
          {gelegt.length === 0 && <span className="text-leise">Tippe die Wörter der Reihe nach an.</span>}
          {gelegt.map((k) => <button key={k} lang="fr" disabled={ok !== undefined} onClick={() => setGelegt(gelegt.filter((x) => x !== k))} className="pop-in min-h-11 rounded-[10px] bg-akzent px-3 text-lg font-semibold text-auf-akzent">{kacheln[k].text}</button>)}
        </div>
        {ok === undefined ? (
          <div className="flex flex-wrap gap-2">
            {kacheln.map(({ text, k }) => <button key={k} lang="fr" disabled={gelegt.includes(k)} onClick={() => legen(k)} className={`min-h-11 rounded-[10px] bg-blatt-2 px-3 text-lg font-semibold active:scale-95 ${gelegt.includes(k) ? 'invisible' : ''}`}>{text}</button>)}
          </div>
        ) : <Aufloesung s={s} ok={ok} settings={settings} />}
      </div>
      {ok === undefined ? <button onClick={pruefen} disabled={gelegt.length !== kacheln.length} className="knopf-haupt min-h-14 w-full text-lg">Prüfen</button> : <button onClick={weiter} className="knopf-haupt min-h-14 w-full text-lg">Weiter</button>}
    </section>
  )
}

function Artikel({ runde, settings, onDone }: { runde: Sentence[]; settings: Settings; onDone: (r: { right: number; total: number }) => void }) {
  const [i, setI] = useState(0)
  const [right, setRight] = useState(0)
  const aufgabe = useMemo<ArtikelAufgabe>(() => artikelAufgabe(runde[i])!, [runde, i])
  const [gewaehlt, setGewaehlt] = useState<string>()
  const sfx = { volume: settings.volume, muted: settings.muted }
  const s = aufgabe.sentence

  const waehlen = (p: string) => {
    if (gewaehlt) return
    setGewaehlt(p)
    const ok = p === aufgabe.answer
    void zaehleAktivitaet().then(() => belohnen(ok ? XP.satzRichtig : XP.satzFalsch, { dailyGoal: settings.dailyGoal }))
    if (ok) { setRight((x) => x + 1); correctSound(right + 1, sfx); vibrate(settings.vibration) } else { wrongSound(sfx); vibrate(settings.vibration, [30, 40, 30]) }
    if (!settings.muted) setTimeout(() => speak(s.fr, { volume: settings.volume }), 300)
  }
  const weiter = () => {
    if (i + 1 >= runde.length) return onDone({ right, total: runde.length })
    setGewaehlt(undefined); setI(i + 1)
  }

  return (
    <section className="space-y-4">
      <UebungsKopf i={i} n={runde.length} onQuit={() => onDone({ right, total: i })} />
      <div className="blatt space-y-3 p-5">
        <div className="text-sm text-leise">Was fehlt vor <b lang="fr">{aufgabe.info.nomen}</b>?</div>
        {!gewaehlt ? <SentenceText sentence={s} luecke={aufgabe.info} className="text-2xl" /> : <Aufloesung s={s} ok={gewaehlt === aufgabe.answer} warum={aufgabe.warum} settings={settings} />}
        <div className="text-leise">{s.de}</div>
      </div>
      {!gewaehlt ? (
        <div className="grid grid-cols-2 gap-2">{aufgabe.options.map((p) => <button key={p} lang="fr" onClick={() => waehlen(p)} className="knopf-rand min-h-16 text-2xl text-tinte">{p}</button>)}</div>
      ) : <button onClick={weiter} className="knopf-haupt min-h-14 w-full text-lg">Weiter</button>}
    </section>
  )
}

function Grammatik({ data, learned, settings }: { data: LearnData; learned: Set<string>; settings: Settings }) {
  const [offen, setOffen] = useState<string>()
  const sentences = useMemo(() => [...data.sentences.values()], [data])
  return (
    <div className="blatt zeilen">
      {GRAMMATIK.map((l) => (
        <div key={l.id}>
          <button onClick={() => setOffen(offen === l.id ? undefined : l.id)} aria-expanded={offen === l.id} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left">
            <span className="flex-1"><span className="block font-bold">{l.titel}</span><span lang="fr" className="block font-hand text-xs leading-loose text-akzent">{l.fr}</span></span>
            <ChevronDown size={20} className={`text-leise transition-transform ${offen === l.id ? 'rotate-180' : ''}`} />
          </button>
          {offen === l.id && (
            <div className="space-y-3 px-4 pb-5">
              {l.text.map((t, k) => <p key={k}>{t}</p>)}
              {l.formel && <p lang="fr" className="rounded-[12px] bg-blatt-2 p-3 text-center font-bold">{l.formel}</p>}
              {beispiele(l.muster, sentences, data.byId, learned).map((s) => (
                <div key={s.id} className="flex items-start gap-3">
                  <div className="flex-1"><SentenceText sentence={s} className="text-lg [&_.text-akzent]:font-normal [&_.text-akzent]:text-inherit" /><div className="text-sm text-leise">{s.de}</div></div>
                  <PlayButtons text={s.fr} size="sm" volume={settings.volume} />
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
