import { useEffect, useRef, useState } from 'react'
import { stopSpeaking } from '../audio'
import { Mic, Repeat, Square, Turtle, Volume2 } from 'lucide-react'
import { abspielen, aufnehmen, kannAufnehmen, kurveAusBlob, satzAbspielen, XP_SHADOW, type Aufnahme } from '../shadowing'
import { belohnen } from '../motivation'
import { correctSound, wrongSound } from '../sfx'
import type { Sentence, Settings } from '../types'
import SentenceText from './SentenceText'
import { Fenster, UebungsKopf } from './Bausteine'

type Kurve = { kurve: number[]; dauer: number }
export type Urteil = 'nochmal' | 'fast' | 'passt'

/** Ein Satz: anhören → nachsprechen → Original + eigene Aufnahme vergleichen → selbst einschätzen. */
export function ShadowSatz({ s, settings, onUrteil }: { s: Sentence; settings: Settings; onUrteil?: (u: Urteil) => void }) {
  const [orig, setOrig] = useState(0)
  const [eigen, setEigen] = useState<Kurve & { url: string }>()
  const [rec, setRec] = useState<Aufnahme>()
  const [pegel, setPegel] = useState(0)
  const [spielt, setSpielt] = useState(false)
  const [fehler, setFehler] = useState<string>()
  const urlRef = useRef<string>(undefined)
  const vol = settings.muted ? 0 : settings.volume

  useEffect(() => {
    setOrig(0); setEigen(undefined); setFehler(undefined)
    if (!settings.muted) void satzAbspielen(s, settings.volume).then(setOrig)
    return stopSpeaking
  }, [s]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current) }, [])

  const original = async (slow = false) => { const d = await satzAbspielen(s, vol, slow); if (!slow && d) setOrig(d) }

  const starten = async () => {
    setFehler(undefined)
    try {
      const r = await aufnehmen(setPegel)
      setRec(r)
      const blob = await r.fertig
      setRec(undefined); setPegel(0)
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      const url = URL.createObjectURL(blob)
      urlRef.current = url
      const k = await kurveAusBlob(blob).catch(() => ({ kurve: [], dauer: 0 }))
      setEigen({ ...k, url })
      void vergleichen(url)
    } catch (e) {
      setRec(undefined)
      setFehler((e as Error).name === 'NotAllowedError' ? 'Mikrofon nicht erlaubt – bitte in den Browser-Einstellungen freigeben.' : `Aufnahme nicht möglich: ${(e as Error).message}`)
    }
  }
  const vergleichen = async (url = eigen?.url) => {
    if (!url) return
    setSpielt(true)
    await original()
    await new Promise((r) => setTimeout(r, 250))
    await abspielen(url, 1)
    setSpielt(false)
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-blatt-2 p-3">
        <SentenceText sentence={s} className="text-2xl" />
        <div className="mt-1">{s.de}</div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => original()} disabled={spielt || !!rec} className="knopf flex-1 bg-akzent/15 text-akzent"><Volume2 size={20} /> Anhören</button>
        <button onClick={() => original(true)} disabled={spielt || !!rec} className="knopf flex-1 bg-akzent/15"><Turtle size={20} /> Langsam</button>
      </div>

      {!kannAufnehmen() ? (
        <p className="text-center text-sm text-leise">Dieser Browser kann nicht aufnehmen – in Chrome oder Safari geht es. Nachsprechen geht trotzdem: anhören, laut mitsprechen.</p>
      ) : rec ? (
        <button onClick={rec.stop} className="knopf-haupt relative w-full overflow-hidden py-4 text-lg">
          <span className="absolute inset-y-0 left-0 bg-white/25 transition-[width]" style={{ width: `${pegel * 100}%` }} />
          <span className="relative"><Square size={18} className="mr-1 inline" /> Ich höre zu … tippen zum Stoppen</span>
        </button>
      ) : (
        <button onClick={starten} disabled={spielt} className="knopf-haupt w-full py-4 text-lg"><Mic size={22} /> {eigen ? 'Nochmal aufnehmen' : 'Nachsprechen'}</button>
      )}
      {fehler && <p className="text-center text-sm text-falsch">{fehler}</p>}

      {eigen && eigen.kurve.length > 0 && (
        <div className="space-y-1">
          <Welle kurve={eigen.kurve} />
          {orig > 0 && eigen.dauer > 0 && (
            <p className="text-center text-sm text-leise">
              Länge: Vorlage {orig.toFixed(1).replace('.', ',')} s, du {eigen.dauer.toFixed(1).replace('.', ',')} s
            </p>
          )}
        </div>
      )}

      {eigen && (
        <>
          <button onClick={() => vergleichen()} disabled={spielt} className="knopf w-full bg-blatt-2">
            <Repeat size={20} /> {spielt ? 'spielt …' : 'Vorlage und ich nacheinander'}
          </button>
          {onUrteil && (
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => onUrteil('nochmal')} className="knopf bg-falsch/15 text-falsch">Nochmal</button>
              <button onClick={() => onUrteil('fast')} className="knopf bg-gold-flaeche/20 text-gold">Fast</button>
              <button onClick={() => onUrteil('passt')} className="knopf bg-richtig/15 text-richtig">Passt!</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

/** Tonkurve der eigenen Aufnahme. */
function Welle({ kurve }: { kurve: number[] }) {
  const n = kurve.length
  return (
    <svg viewBox="0 0 80 20" preserveAspectRatio="none" className="h-10 w-full rounded-lg bg-blatt-2 text-akzent" aria-hidden>
      {kurve.map((v, i) => <rect key={i} x={(i * 80) / n + 0.15} width={80 / n - 0.3} y={10 - v * 9} height={Math.max(0.4, v * 18)} rx={0.3} fill="currentColor" />)}
    </svg>
  )
}

/** Runde mit mehreren Sätzen. */
export function ShadowRunde({ runde, settings, onDone }: { runde: Sentence[]; settings: Settings; onDone: (r: { right: number; total: number }) => void }) {
  const [i, setI] = useState(0)
  const [right, setRight] = useState(0)
  const sfx = { volume: settings.volume, muted: settings.muted }
  const urteil = (u: Urteil) => {
    const r = right + (u === 'passt' ? 1 : 0)
    setRight(r)
    if (u === 'nochmal') { wrongSound(sfx); return } // gleicher Satz nochmal
    correctSound(r, sfx)
    void belohnen(XP_SHADOW[u], { dailyGoal: settings.dailyGoal })
    if (i + 1 >= runde.length) onDone({ right: r, total: runde.length })
    else setI(i + 1)
  }
  return (
    <section className="space-y-4">
      <UebungsKopf i={i} n={runde.length} onQuit={() => onDone({ right, total: i })} />
      <div className="blatt p-5">
        <ShadowSatz key={runde[i].id} s={runde[i]} settings={settings} onUrteil={urteil} />
      </div>
    </section>
  )
}

/** Fenster für einen einzelnen Satz (aus der Vokabelkarte). Schließt nur über ✕. */
export function ShadowFenster({ s, settings, onClose }: { s: Sentence; settings: Settings; onClose: () => void }) {
  return (
    <Fenster titel="Nachsprechen" onClose={onClose}>
      <div className="space-y-3">
        <ShadowSatz s={s} settings={settings}
          onUrteil={(u) => { void belohnen(XP_SHADOW[u], { dailyGoal: settings.dailyGoal }); if (u !== 'nochmal') onClose() }} />
      </div>
    </Fenster>
  )
}
