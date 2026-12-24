// Suche in Notizen, Tausch-Merkern, Schichtnamen, Jobs und Feiertagen.

import type { Datum } from './datum.ts'
import type { FeiertagSuche } from './feiertage.ts'
import type { Job, Tag, Vorlage } from './modell.ts'

export const einfach = (s: string): string =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export interface Treffer {
  datum: Datum
  /** worin gefunden wurde */
  wo: 'notiz' | 'tausch' | 'schicht' | 'feiertag'
  text: string
}

export function suche(
  frage: string, tage: ReadonlyMap<Datum, Tag>, vorlagen: readonly Vorlage[], jobs: readonly Job[], feiertag: FeiertagSuche, heute: Datum, hoechstens = 60,
): { kommend: Treffer[]; vergangen: Treffer[]; mehr: boolean } {
  const worte = einfach(frage).split(/\s+/).filter(Boolean)
  const passt = (s: string | undefined): s is string => {
    if (!s) return false
    const t = einfach(s)
    return worte.every((w) => t.includes(w))
  }
  const kommend: Treffer[] = []
  const vergangen: Treffer[] = []
  if (worte.length === 0) return { kommend, vergangen, mehr: false }
  const vName = new Map(vorlagen.map((v) => [v.id, v.name]))
  const jName = new Map(jobs.map((j) => [j.id, j.name]))
  const mehrere = jobs.filter((j) => !j.archiv).length > 1
  const sortiert = [...tage.values()].sort((a, b) => (a.datum < b.datum ? -1 : 1))
  for (const t of sortiert) {
    const ziel = t.datum >= heute ? kommend : vergangen
    if (passt(t.notiz)) ziel.push({ datum: t.datum, wo: 'notiz', text: t.notiz })
    for (const e of t.eintraege) {
      if (passt(e.tausch)) ziel.push({ datum: t.datum, wo: 'tausch', text: `Getauscht mit ${e.tausch}` })
      const name = e.art === 'urlaub' ? 'Urlaub' : e.art === 'krank' ? 'Krank' : e.art === 'frei' ? 'Frei' : ((e.vorlageId ? vName.get(e.vorlageId) : undefined) ?? e.name ?? 'Eigene Zeit')
      const voll = mehrere && jName.get(e.jobId) ? `${name}, ${jName.get(e.jobId)}` : name
      if (passt(voll)) ziel.push({ datum: t.datum, wo: 'schicht', text: voll })
    }
    const f = feiertag(t.datum)
    if (f && passt(f.name)) ziel.push({ datum: t.datum, wo: 'feiertag', text: f.name })
  }
  vergangen.reverse()
  return { kommend: kommend.slice(0, hoechstens), vergangen: vergangen.slice(0, hoechstens), mehr: kommend.length > hoechstens || vergangen.length > hoechstens }
}
