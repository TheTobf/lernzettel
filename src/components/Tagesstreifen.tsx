import { istFrei, type PlanEinstellung, type PlanStand } from '../plan'
import { plusTage, tageZwischen, wochentag } from '../woche'

interface Props {
  heute: string
  klausur: string
  plan?: PlanStand
  einstellung?: PlanEinstellung
}

/** Der Weg bis zur Klausur: ein Strich je Tag, nach Wochen gruppiert. Hoch = an dem Tag ist ein Lernzettel geplant. */
export default function Tagesstreifen({ heute, klausur, plan, einstellung }: Props) {
  const anzahl = tageZwischen(heute, klausur)
  // Weiter weg als 12 Wochen wird es zu eng für einen Strich pro Tag
  if (anzahl < 1 || anzahl > 84) return null
  const geplant = new Map<string, number>()
  for (const o of plan?.offen ?? []) geplant.set(o.datum, (geplant.get(o.datum) ?? 0) + 1)
  const wochen: string[][] = [[]]
  for (let i = 0; i < anzahl; i++) {
    const tag = plusTage(heute, i)
    if (i && wochentag(tag) === 1) wochen.push([])
    wochen.at(-1)!.push(tag)
  }
  return (
    <div className="flex h-9 items-end gap-[3px]" role="img" aria-label={`${anzahl} Tage bis zur Klausur${plan ? `, noch ${plan.offen.length} Lernzettel eingeplant` : ''}`}>
      {wochen.map((w) => (
        <div key={w[0]} className="flex items-end gap-px" style={{ flex: w.length }}>
          {w.map((tag) => {
            const frei = einstellung && istFrei(tag, einstellung)
            const n = geplant.get(tag) ?? 0
            return (
              <span
                key={tag}
                className={`min-w-0 flex-1 rounded-[1.5px] ${n ? 'bg-fach' : frei ? 'bg-tinte/12' : 'bg-tinte/28'}`}
                style={{ height: `${n ? 20 + Math.min(n - 1, 2) * 6 : frei ? 5 : 11}px` }}
              />
            )
          })}
        </div>
      ))}
      <span className="h-9 w-[5px] shrink-0 rounded-[2px] bg-tinte" />
    </div>
  )
}
