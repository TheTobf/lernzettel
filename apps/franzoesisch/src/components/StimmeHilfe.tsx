import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { speak, useStimmen } from '../audio'
import { plattform, STIMMEN_HILFE, type Plattform } from '../stimmen'

/** Anleitung je Gerät: französische Stimme laden. */
export function StimmenAnleitung() {
  const [p, setP] = useState<Plattform>(plattform())
  const h = STIMMEN_HILFE[p]
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {(['iphone', 'android'] as const).map((x) => (
          <button key={x} onClick={() => setP(x)} className={`knopf min-h-11 flex-1 ${p === x ? 'bg-akzent text-auf-akzent' : 'bg-blatt-2'}`}>{x === 'iphone' ? 'iPhone' : 'Android'}</button>
        ))}
      </div>
      <div className="font-bold">{h.titel}</div>
      <ol className="list-decimal space-y-1 pl-5">{h.schritte.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="text-sm text-leise">{h.tipp}</p>
    </div>
  )
}

/** Knopf zum Ausprobieren und, falls nötig, die Anleitung. */
export default function StimmeTesten({ volume }: { volume: number }) {
  const { status } = useStimmen()
  const [getestet, setGetestet] = useState(false)
  const [hilfe, setHilfe] = useState(false)
  const fehlt = status === 'fehlt' || status === 'geht-nicht'
  return (
    <div className="space-y-2">
      <button onClick={() => { speak('Bonjour ! Bienvenue en France.', { volume }); setGetestet(true) }} className="knopf-rand w-full"><Volume2 size={20} /> Stimme testen</button>
      {getestet && !fehlt && !hilfe && (
        <p className="text-sm text-leise">„Bonjour ! Bienvenue en France.“ gehört? Dann passt alles.{' '}
          <button className="min-h-11 font-semibold text-akzent underline underline-offset-4" onClick={() => setHilfe(true)}>Ich höre nichts</button></p>
      )}
      {fehlt && <p className="rounded-[12px] bg-gold-flaeche/20 p-3 text-sm">Auf diesem Gerät fehlt eine französische Stimme. Du kannst trotzdem lernen – mit Stimme ist es schöner:</p>}
      {(fehlt || hilfe) && <StimmenAnleitung />}
    </div>
  )
}
