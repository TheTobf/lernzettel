import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { dauerText } from '../lernzeit'
import { lerntag, startOfDay } from '../tag'

/** Heute auf einen Blick: Lernzeit, geschaffte Karten, davon neue Wörter. */
export default function Heute() {
  const ab = startOfDay()
  const p = useLiveQuery(() => db.profile.get('me'))
  const karten = useLiveQuery(() => db.reviewLog.where('at').aboveOrEqual(ab).count(), [ab])
  const neu = useLiveQuery(() => db.cards.where('kind').equals('vokabel').filter((c) => (c.introducedAt ?? 0) >= ab).count(), [ab])
  const wert = (n: string, label: string) => (
    <div className="px-1"><div className="text-xl font-bold tabular-nums">{n}</div><div className="text-sm text-leise">{label}</div></div>
  )
  return (
    <div className="grid grid-cols-3 py-2 text-center">
      {wert(dauerText(p?.lernzeit?.[lerntag()] ?? 0), 'heute gelernt')}
      {wert(`${karten ?? 0}`, karten === 1 ? 'Karte' : 'Karten')}
      {wert(`${neu ?? 0}`, neu === 1 ? 'neues Wort' : 'neue Wörter')}
    </div>
  )
}
