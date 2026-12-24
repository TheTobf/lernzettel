import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { louis } from '../muenzen'
import { aktuelleSaison, stufeAus } from '../pass'
import { STUFEN_PRO_SAISON } from '../content/pass'

/** Reise-Pass-Fortschritt; hier landen die Münzen (id="pass-ziel"). */
export default function PassLeiste() {
  const p = useLiveQuery(() => db.profile.get('me'))
  const offen = useSyncExternalStore(louis.subscribe, () => louis.ausstehend)
  const [puls, setPuls] = useState(0)
  const saison = aktuelleSaison()
  const { stufe, ratio, fertig } = stufeAus(Math.max(0, (p?.seasonXp?.[saison.id] ?? 0) - offen))
  useEffect(() => {
    const on = () => setPuls((x) => x + 1)
    window.addEventListener('muenze-da', on)
    return () => window.removeEventListener('muenze-da', on)
  }, [])
  return (
    <Link to="/pass" className="flex min-h-9 items-center gap-2.5 px-4 text-sm md:px-8" aria-label={`Reise-Pass, Stufe ${stufe} von ${STUFEN_PRO_SAISON}`}>
      <span className="shrink-0 font-semibold">Reise-Pass</span>
      <span id="pass-ziel" className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-blatt-2">
        <span className="absolute inset-y-0 left-0 rounded-full bg-gold-flaeche transition-[width] duration-150" style={{ width: `${(fertig ? 1 : ratio) * 100}%` }} />
        {puls > 0 && <span key={puls} className="muenz-puls absolute inset-0 rounded-full" />}
      </span>
      <span className="shrink-0 text-leise tabular-nums">Stufe {stufe}</span>
    </Link>
  )
}

/** Bildschirmposition, an der die Münzen landen: Ende der Füllung. */
export function zielPunkt() {
  const r = document.getElementById('pass-ziel')?.getBoundingClientRect()
  if (!r?.width) return { x: window.innerWidth / 2, y: 20 }
  const fill = document.getElementById('pass-ziel')!.firstElementChild?.getBoundingClientRect()
  return { x: Math.max(r.left + 6, (fill?.right ?? r.left) - 4), y: r.top + r.height / 2 }
}
