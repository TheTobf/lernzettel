import { useEffect, useRef, useState } from 'react'
import type { LearnData } from '../data'
import { Headphones, Pause, Play } from 'lucide-react'
import { sprechen, stopSpeaking } from '../audio'
import { mitArtikel } from '../text'
import { useFokus } from '../fokus'
import { ArtikelWort, Laut } from './Bausteine'
import { hoerListe } from '../hoermodus'
import type { CardState, Settings, Word } from '../types'

const warte = (ms: number, signal: AbortSignal) => new Promise<void>((res, rej) => {
  const t = setTimeout(res, ms)
  signal.addEventListener('abort', () => { clearTimeout(t); rej(new DOMException('abgebrochen', 'AbortError')) }, { once: true })
})

/** Spricht einen Text und wartet; bei Abbruch wird ein Fehler geworfen, der die Schleife beendet. */
async function sag(text: string, sprache: 'fr' | 'de', volume: number, signal: AbortSignal) {
  await sprechen(text, { volume, sprache }, signal)
  if (signal.aborted) throw new DOMException('abgebrochen', 'AbortError')
}

/**
 * Hörmodus: läuft von allein, ohne aufs Display zu schauen. Pro Wort:
 * Wort → Pause zum Erinnern → deutsche Bedeutung → Satz → Pause zum Nachsprechen → Satz noch einmal.
 * Bewertet nichts und ändert keine Karten.
 */
export default function Hoermodus({ data, cards, settings, onClose }: {
  data: LearnData
  cards: CardState[]
  settings: Settings
  onClose: () => void
}) {
  useFokus()
  const [liste] = useState<Word[]>(() => hoerListe(data.words, cards))
  const [idx, setIdx] = useState(0)
  const [laeuft, setLaeuft] = useState(true)
  const [schritt, setSchritt] = useState('')
  const lauf = useRef<AbortController | null>(null)
  const vol = settings.volume

  useEffect(() => {
    if (!laeuft || !liste.length) return
    const ctrl = new AbortController()
    lauf.current = ctrl
    const s = ctrl.signal
    ;(async () => {
      try {
        for (let i = idx; ; i = (i + 1) % liste.length) {
          setIdx(i)
          const w = liste[i]
          const satz = data.sentences.get(w.sentenceIds[0])
          setSchritt('Wort')
          await sag(mitArtikel(w), 'fr', vol, s)
          await warte(2500, s)
          setSchritt('Bedeutung')
          await sag(w.meaningsDe.slice(0, 2).join(', ').replace(/\(.*?\)/g, ''), 'de', vol, s)
          await warte(800, s)
          if (satz) {
            setSchritt('Satz')
            const t0 = Date.now()
            await sag(satz.fr, 'fr', vol, s)
            const dauer = Math.min(8000, Date.now() - t0)
            setSchritt('Nachsprechen')
            await warte(dauer + 1200, s)
            setSchritt('Satz')
            await sag(satz.fr, 'fr', vol, s)
          }
          await warte(1500, s)
        }
      } catch { /* abgebrochen */ }
    })()
    return () => ctrl.abort()
  }, [laeuft]) // eslint-disable-line react-hooks/exhaustive-deps

  // Bildschirm wach halten, solange es läuft
  useEffect(() => {
    if (!laeuft) return
    let lock: { release: () => Promise<void> } | undefined
    const wl = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<typeof lock> } }).wakeLock
    wl?.request('screen').then((l) => { lock = l }).catch(() => {})
    return () => { void lock?.release().catch(() => {}) }
  }, [laeuft])

  useEffect(() => () => { lauf.current?.abort(); stopSpeaking() }, [])

  const w = liste[idx]
  const satz = w && data.sentences.get(w.sentenceIds[0])
  const zeigeDeutsch = schritt !== 'Wort'

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-bold"><Headphones size={26} /> Hörmodus</h1>
        <button onClick={onClose} className="knopf min-h-12 px-4">Beenden</button>
      </div>
      {!w ? (
        <p className="blatt p-6 text-center text-leise">Noch keine Wörter zum Hören – lerne erst ein paar Karten.</p>
      ) : (
        <>
          <div className="blatt space-y-3 p-6 text-center">
            <div className="text-sm text-leise">{idx + 1} von {liste.length}{schritt && `, ${schritt}`}</div>
            <div className="text-5xl leading-tight font-bold hyphens-auto"><ArtikelWort w={w} /></div>
            {settings.lautschrift && <Laut className="text-leise">{w.laut}</Laut>}
            <div className={`text-2xl font-bold text-akzent transition-opacity ${zeigeDeutsch ? 'opacity-100' : 'opacity-0'}`}>
              {w.meaningsDe.slice(0, 2).join(', ')}
            </div>
            {satz && (
              <div className={`space-y-1 transition-opacity ${schritt === 'Satz' || schritt === 'Nachsprechen' ? 'opacity-100' : 'opacity-40'}`}>
                <div lang="fr" className="text-xl">{satz.fr}</div>
                <div className="text-sm text-leise">{satz.de}</div>
              </div>
            )}
          </div>
          <button onClick={() => setLaeuft((x) => !x)} className="knopf-haupt min-h-32 w-full text-3xl">
            {laeuft ? <><Pause size={32} /> Pause</> : <><Play size={32} /> Weiter</>}
          </button>
          <p className="text-center text-sm text-leise">
            Läuft von allein: Wort → kurz überlegen → Bedeutung → Satz → nachsprechen → Satz.
            Bewertet nichts. Der Bildschirm bleibt an.
          </p>
        </>
      )}
    </section>
  )
}
