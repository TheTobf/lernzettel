import type { KastenStand } from '../luecken'

/** Die fünf Fächer des Karteikastens als Stapel, links die neuen Sätze. Je weiter rechts, desto sicherer. */
export default function Karteikasten({ stand }: { stand: KastenStand }) {
  const stapel = [{ name: 'neu', anzahl: stand.neu }, ...stand.faecher.map((anzahl, i) => ({ name: String(i + 1), anzahl }))]
  const max = Math.max(1, ...stapel.map((s) => s.anzahl))
  return (
    <div className="grid grid-cols-6 gap-1.5" role="img" aria-label={`Karteikasten: ${stand.neu} neu, ${stand.faecher.map((n, i) => `${n} in Fach ${i + 1}`).join(', ')}`}>
      {stapel.map((s, i) => (
        <span key={s.name} className="flex flex-col items-center">
          <span className="flex h-16 w-full flex-col justify-end rounded-t-[4px] border-x-[1.5px] border-b-[1.5px] border-tinte/30 px-1 pb-1">
            <span className="text-center text-[0.95rem] leading-tight font-bold">{s.anzahl || ''}</span>
            {s.anzahl > 0 && <span className={`rounded-[2px] ${i ? 'bg-fach' : 'bg-tinte/35'}`} style={{ height: `${Math.max(3, (s.anzahl / max) * 36)}px` }} />}
          </span>
          <span className="mt-0.5 text-sm">{s.name}</span>
        </span>
      ))}
    </div>
  )
}
