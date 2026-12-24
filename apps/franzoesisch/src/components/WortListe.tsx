import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { sucheWoerter } from '../suche'
import type { LearnData } from '../data'
import type { CardState, Settings, Word } from '../types'
import { mitArtikel } from '../text'
import { inZeit, isLearned } from '../srs'
import SentenceText from './SentenceText'
import PlayButtons from './PlayButtons'
import VerbFenster from './VerbFenster'
import { ArtikelWort, artText, Laut } from './Bausteine'

/** Wie die Lektion heißt: Thema im Reise-Block, sonst „Alltag“. */
export const lektionName = (w: Word) => `Lektion ${w.lesson}: ${w.thema ?? 'Alltag'}`

/** Alle Wörter einer Lektion zum Nachschlagen, mit Lernstand und Suche. */
export default function WortListe({ data, cards, settings }: { data: LearnData; cards: Map<string, CardState>; settings: Settings }) {
  const offen = data.words.find((w) => !cards.get(w.id))?.lesson ?? 1
  const [lesson, setLesson] = useState(offen)
  const lektionen = useMemo(() => [...new Map(data.words.map((w) => [w.lesson, w])).values()], [data])
  const [suche, setSuche] = useState('')
  const [nurGelernt, setNurGelernt] = useState(false)
  const [verb, setVerb] = useState<string>()
  const treffer = useMemo(() => sucheWoerter(nurGelernt ? data.words.filter((w) => { const c = cards.get(w.id); return c && isLearned(c) }) : data.words, suche), [data, cards, suche, nurGelernt])
  const sucht = suche.trim().length > 0
  const list = sucht ? treffer : data.words.filter((w) => w.lesson === lesson)
  const stand = (c?: CardState) => (!c ? 'noch neu' : !isLearned(c) ? 'in Arbeit' : c.due <= Date.now() ? 'gelernt, jetzt wieder dran' : `gelernt, wieder ${inZeit(c.due - Date.now())}`)

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={20} className="absolute top-1/2 left-4 -translate-y-1/2 text-leise" />
        <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} enterKeyHint="search" placeholder="Suchen: Wasser, eau, hotel …" aria-label="Wörter suchen"
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          className="min-h-13 w-full rounded-[12px] border-2 border-linie bg-blatt pr-12 pl-12 text-lg outline-none focus:border-akzent [&::-webkit-search-cancel-button]:hidden" />
        {sucht && <button onClick={() => setSuche('')} aria-label="Suche leeren" className="absolute inset-y-0 right-1 flex w-11 items-center justify-center"><X size={20} /></button>}
      </div>
      {sucht ? (
        <div className="flex items-center gap-2">
          {([[false, 'Alle'], [true, 'Nur gelernte']] as const).map(([v, label]) => (
            <button key={label} onClick={() => setNurGelernt(v)} className={`knopf min-h-11 px-3 ${nurGelernt === v ? 'bg-akzent text-auf-akzent' : 'bg-blatt-2'}`}>{label}</button>
          ))}
          <span className="text-sm text-leise">{treffer.length >= 60 ? 'über 60' : treffer.length} Treffer</span>
        </div>
      ) : (
        <select value={lesson} onChange={(e) => setLesson(+e.target.value)} aria-label="Lektion" className="min-h-12 w-full rounded-[12px] bg-blatt-2 px-3 text-base font-semibold">
          {lektionen.map((w) => <option key={w.lesson} value={w.lesson}>{lektionName(w)}</option>)}
        </select>
      )}
      {sucht && !treffer.length && <p className="blatt p-4 text-center">Nichts gefunden{nurGelernt ? ' unter deinen gelernten Wörtern' : ''}.</p>}
      <ul className="blatt zeilen px-4">
        {list.map((w) => {
          const s = data.sentences.get(w.sentenceIds[0])
          return (
            <li key={w.id} className="space-y-2 py-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-2xl font-bold"><ArtikelWort w={w} /> {settings.emoji && w.emoji && <span className="text-xl" aria-hidden>{w.emoji}</span>}</div>
                  <div className="text-sm text-leise">{settings.lautschrift && w.laut && <><Laut>{w.laut}</Laut>{' '}</>}{artText(w)}</div>
                  <div className="text-lg">{w.meaningsDe.join(', ')}</div>
                  <div className="text-sm text-leise">{sucht && `${lektionName(w)}, `}{stand(cards.get(w.id))}</div>
                </div>
                <PlayButtons text={mitArtikel(w)} size="sm" volume={settings.volume} />
              </div>
              {s && (
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1"><SentenceText sentence={s} className="text-lg" /><div className="text-leise">{s.de}</div>{s.grammar && <div className="pt-1 text-sm">{s.grammar}</div>}</div>
                  <PlayButtons text={s.fr} size="sm" volume={settings.volume} />
                </div>
              )}
              {data.verben.has(w.id) && <button onClick={() => setVerb(w.id)} className="min-h-11 font-semibold text-akzent underline underline-offset-4">Alle Verbformen</button>}
            </li>
          )
        })}
      </ul>
      {verb && <VerbFenster v={data.verben.get(verb)!} settings={settings} onClose={() => setVerb(undefined)} />}
    </div>
  )
}
