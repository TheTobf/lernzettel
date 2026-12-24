import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { speak } from '../audio'
import type { Settings, Tempus, Verb } from '../types'
import { fuerwort, passeCompose, verbinde } from '../verben'
import { Fenster, Laut } from './Bausteine'

const ZEITEN: { id: Tempus | 'pc'; label: string; de: string }[] = [
  { id: 'p', label: 'Présent', de: 'Gegenwart: ich mache' }, { id: 'pc', label: 'Passé composé', de: 'Vergangenes: ich habe gemacht' },
  { id: 'i', label: 'Imparfait', de: 'Wie es früher war: ich machte' }, { id: 'f', label: 'Futur', de: 'Zukunft: ich werde machen' },
  { id: 'c', label: 'Conditionnel', de: 'Höflich und möglich: ich würde machen' },
]
const SICH = ['me', 'te', 'se', 'nous', 'vous', 'se']

/** Alle Formen eines Verbs; Antippen liest sie vor. */
export default function VerbFenster({ v, settings, onClose }: { v: Verb; settings: Settings; onClose: () => void }) {
  const [zeit, setZeit] = useState<Tempus | 'pc'>('p')
  const zeilen = [0, 1, 2, 3, 4, 5].flatMap((k) => {
    const einfach = zeit === 'pc' ? '' : v[zeit][k]
    if (zeit !== 'pc' && !einfach) return []
    if (zeit === 'pc' && !v.p[k]) return []
    const pc = zeit === 'pc' ? passeCompose(v, k) : undefined
    const form = pc?.form ?? einfach
    const sprich = pc?.sprich ?? einfach
    const vokal = /^[aeiouhàâäéèêëîïôöûùüœ]/i.test(form)
    const sich = v.reflexiv ? (vokal && k !== 3 && k !== 4 ? `${SICH[k][0]}’` : `${SICH[k]} `) : ''
    const pron = v.reflexiv ? ['je', 'tu', 'il', 'nous', 'vous', 'ils'][k] : fuerwort(k, form)
    return [{ k, pron, form: sich + form, voll: verbinde(pron, sich + sprich), laut: zeit === 'pc' ? '' : v.laut?.[zeit]?.[k] ?? '' }]
  })
  return (
    <Fenster titel={<span lang="fr">{v.inf} <span className="text-base font-normal text-leise">{v.de}</span></span>} onClose={onClose}>
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-2">
        {ZEITEN.map((z) => (
          <button key={z.id} lang="fr" onClick={() => setZeit(z.id)} className={`knopf min-h-11 shrink-0 px-3 ${zeit === z.id ? 'bg-akzent text-auf-akzent' : 'bg-blatt-2'}`}>{z.label}</button>
        ))}
      </div>
      <p className="pb-2 text-sm text-leise">{ZEITEN.find((z) => z.id === zeit)!.de}</p>
      <div className="zeilen">
        {zeilen.map((z) => (
          <button key={z.k} onClick={() => speak(z.voll, { volume: settings.volume })} className="flex min-h-12 w-full items-center gap-3 text-left text-lg">
            <span lang="fr" className="w-14 text-right text-leise">{z.pron}</span>
            <span lang="fr" className="flex-1 font-semibold">{z.form} {settings.lautschrift && z.laut && <Laut className="text-base font-normal text-leise">{z.laut}</Laut>}</span>
            <Volume2 size={18} className="text-akzent" />
          </button>
        ))}
      </div>
    </Fenster>
  )
}
