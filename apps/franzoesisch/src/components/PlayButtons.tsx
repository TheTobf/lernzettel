import { Turtle, Volume2 } from 'lucide-react'
import { speak } from '../audio'

/** Vorlesen normal und langsam. */
export default function PlayButtons({ text, size = 'md', volume = 1 }: { text: string; size?: 'sm' | 'md'; volume?: number }) {
  const cls = `inline-flex shrink-0 items-center justify-center rounded-full transition active:scale-90 ${size === 'sm' ? 'h-11 w-11' : 'h-13 w-13'}`
  const g = size === 'sm' ? 20 : 24
  return (
    <span className="inline-flex gap-1.5" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-label="Vorlesen" onClick={() => speak(text, { volume })} className={`${cls} bg-akzent text-auf-akzent`}><Volume2 size={g} /></button>
      <button type="button" aria-label="Langsam vorlesen" onClick={() => speak(text, { slow: true, volume })} className={`${cls} bg-blatt-2 text-akzent`}><Turtle size={g} /></button>
    </span>
  )
}
