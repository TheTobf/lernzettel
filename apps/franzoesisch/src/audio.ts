/**
 * Aussprache über die Gerätestimme (Web Speech API, fr-FR). Es gibt keine Audiodateien.
 * Stimme und Tempo setzt die App aus den Einstellungen (setAussprache).
 */
import { useSyncExternalStore } from 'react'
import { waehleStimme } from './stimmen'
import { zumSprechen } from './text'

const kann = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'

let wunsch = ''
let tempo = 0.9
export function setAussprache(stimme: string, t: number) { wunsch = stimme; tempo = t }

// ---------- Stimmenliste ----------

let stimmen: SpeechSynthesisVoice[] = []
let geladen = false
const hoerer = new Set<() => void>()

function lade() {
  const neu = kann() ? speechSynthesis.getVoices() : []
  if (!neu.length && !geladen) return
  stimmen = neu
  geladen = geladen || neu.length > 0
  schnappschuss = { stimmen, status: status() }
  hoerer.forEach((h) => h())
}

export type StimmenStatus = 'laedt' | 'da' | 'fehlt' | 'unbekannt' | 'geht-nicht'
let wartezeitUm = false
function status(): StimmenStatus {
  if (!kann()) return 'geht-nicht'
  if (stimmen.length) return waehleStimme(stimmen, wunsch) ? 'da' : 'fehlt'
  // Manche Browser nennen nie eine Liste, sprechen aber trotzdem – dann nichts Falsches behaupten
  return wartezeitUm ? 'unbekannt' : 'laedt'
}
let schnappschuss: { stimmen: SpeechSynthesisVoice[]; status: StimmenStatus } = { stimmen: [], status: 'laedt' }

if (kann()) {
  lade()
  speechSynthesis.addEventListener?.('voiceschanged', lade)
  // Android meldet die Liste manchmal erst spät oder ohne Ereignis
  for (const ms of [300, 1000, 2500]) setTimeout(lade, ms)
  setTimeout(() => { wartezeitUm = true; schnappschuss = { stimmen, status: status() }; hoerer.forEach((h) => h()) }, 3000)
} else schnappschuss = { stimmen: [], status: 'geht-nicht' }

/** Alle Stimmen des Geräts und ob eine französische dabei ist. */
export const useStimmen = () => useSyncExternalStore(
  (h) => { hoerer.add(h); return () => { hoerer.delete(h) } },
  () => schnappschuss,
)

// ---------- Sprechen ----------

let lauf = 0          // jede neue Wiedergabe und jedes Stoppen zählt hoch – ältere Aufrufe verfallen dann
let tonBis = 0
let aktuell: SpeechSynthesisUtterance | undefined // Chrome räumt sonst mitten im Satz auf und meldet kein Ende
let zuletztAbgebrochen = 0

/** Läuft gerade Ton? (für die Lernzeit, z. B. im Hörmodus) */
export const tonLaeuft = (now = Date.now()) => now < tonBis || (kann() && speechSynthesis.speaking)

/** Geschätzte Sprechdauer in ms – Notbremse, falls „fertig“ nie gemeldet wird. */
export const schaetzeDauer = (text: string, rate = 1) => (500 + text.length * 75) / rate

export interface SprechOptionen {
  slow?: boolean
  volume?: number
  /** 'de' spricht mit der deutschen Stimme (Hörmodus) */
  sprache?: 'fr' | 'de'
  onStart?: () => void
  onEnd?: () => void
}

/** Spricht einen Text. Ein neuer Aufruf löst den laufenden ab. */
export function speak(text: string, { slow = false, volume = 1, sprache = 'fr', onStart, onEnd }: SprechOptionen = {}) {
  if (!kann()) { onEnd?.(); return }
  const vorher = speechSynthesis.speaking || speechSynthesis.pending
  stopSpeaking()
  const meinLauf = lauf
  if (volume <= 0) { onEnd?.(); return }
  const u = new SpeechSynthesisUtterance(zumSprechen(text))
  if (sprache === 'fr') {
    const v = waehleStimme(stimmen.length ? stimmen : speechSynthesis.getVoices(), wunsch)
    u.lang = v?.lang.replace('_', '-') ?? 'fr-FR'
    if (v) u.voice = v
    u.rate = slow ? Math.min(0.55, tempo * 0.65) : tempo
  } else {
    u.lang = 'de-DE'
    const v = speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith('de'))
    if (v) u.voice = v
    u.rate = 1
  }
  u.volume = Math.min(1, volume)
  let zu = false
  const ende = () => {
    if (zu) return
    zu = true
    clearTimeout(notbremse)
    if (aktuell === u) aktuell = undefined
    if (meinLauf === lauf) { tonBis = 0; onEnd?.() } // nicht nach manuellem Stopp (sonst käme z. B. der Satz der alten Karte)
  }
  const notbremse = setTimeout(ende, schaetzeDauer(text, u.rate) * 1.6 + 4000)
  u.onstart = () => { if (meinLauf === lauf) onStart?.() }
  u.onend = ende
  u.onerror = ende
  aktuell = u
  tonBis = Date.now() + schaetzeDauer(text, u.rate) + 1500
  const los = () => { if (meinLauf === lauf) speechSynthesis.speak(u) }
  // Android verschluckt den Text, wenn man direkt nach dem Abbrechen weiterspricht
  if (vorher || Date.now() - zuletztAbgebrochen < 80) setTimeout(los, 90)
  else los()
}

/** Hält die laufende Wiedergabe an (z. B. beim Kartenwechsel). */
export function stopSpeaking() {
  lauf++
  tonBis = 0
  aktuell = undefined
  if (!kann()) return
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    speechSynthesis.cancel()
    zuletztAbgebrochen = Date.now()
  }
}

/** Spricht und wartet auf das Ende (oder bis `signal` abbricht). Gibt die gesprochene Dauer in Sekunden zurück. */
export function sprechen(text: string, opt: Omit<SprechOptionen, 'onEnd' | 'onStart'> = {}, signal?: AbortSignal) {
  return new Promise<number>((ok) => {
    if (signal?.aborted) return ok(0)
    let start = 0
    const fertig = () => { signal?.removeEventListener('abort', abbruch); ok(start ? (performance.now() - start) / 1000 : 0) }
    const abbruch = () => { stopSpeaking(); fertig() }
    signal?.addEventListener('abort', abbruch, { once: true })
    if (!kann()) { setTimeout(fertig, schaetzeDauer(text)); return } // ohne Stimme: Zeit zum Mitlesen
    speak(text, { ...opt, onStart: () => { start = performance.now() }, onEnd: fertig })
  })
}

/**
 * iPhone: Die Stimme darf erst nach einem Tipp sprechen. Beim allerersten Tipp wird deshalb ein stiller Text
 * gesprochen – danach klappt auch das automatische Vorlesen beim Umdrehen der Karten.
 */
export function stimmeEntsperren() {
  if (!kann()) return
  const los = () => {
    window.removeEventListener('click', los, true)
    if (speechSynthesis.speaking || speechSynthesis.pending) return
    const u = new SpeechSynthesisUtterance(' ')
    u.volume = 0
    u.lang = 'fr-FR'
    speechSynthesis.speak(u)
  }
  window.addEventListener('click', los, true)
}
