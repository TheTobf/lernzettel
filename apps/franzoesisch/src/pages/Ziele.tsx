import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Banknote, BedDouble, Check, ChevronDown, Clock, Coffee, Croissant, ExternalLink, Hand, HeartPulse, Landmark, Lock, MessagesSquare, ShoppingBag, Signpost, Smile, Train, TramFront, UserRound, Utensils, type LucideIcon } from 'lucide-react'
import { loadData, type LearnData } from '../data'
import { db, setzeEinstellung } from '../db'
import { MEDIEN, type SituationsBild } from '../content/ziele'
import { learnedIds, situationStatus } from '../progress'
import { abdeckung, hochrechnung, stufe, tageBis, tempo } from '../coverage'
import { DEFAULT_SETTINGS } from '../types'
import { mitArtikel } from '../text'
import PlayButtons from '../components/PlayButtons'
import { Titel } from '../components/Bausteine'

const BILD: Record<SituationsBild, LucideIcon> = {
  hand: Hand, person: UserRound, baecker: Croissant, geld: Banknote, cafe: Coffee, restaurant: Utensils, uhr: Clock, weg: Signpost, metro: TramFront, zug: Train,
  hotel: BedDouble, einkauf: ShoppingBag, notfall: HeartPulse, sehen: Landmark, wetter: Smile, reden: MessagesSquare,
}

/** Wohin du hinarbeitest: Was geht in Frankreich schon, welche Medien sind freigeschaltet. */
export default function Ziele() {
  const [data, setData] = useState<LearnData>()
  const [open, setOpen] = useState<string>()
  const cards = useLiveQuery(() => db.cards.where('kind').equals('vokabel').toArray())
  const settings = { ...DEFAULT_SETTINGS, ...useLiveQuery(() => db.settings.get('me')) }
  useEffect(() => { loadData().then(setData) }, [])
  if (!data || !cards) return <p className="text-leise">Wird geladen …</p>

  const learned = learnedIds(cards)
  const status = situationStatus(data.words, learned)
  const ready = status.filter((x) => x.ready).length
  const jetzt = abdeckung(data.words, learned)
  const t = tempo(cards, settings.newPerDay)
  const tage = tageBis(settings.reiseDatum)
  const reise = tage !== undefined ? hochrechnung(data.words, learned, t.proTag, tage) : undefined
  const naechstes = MEDIEN.find((m) => learned.size < m.minWords)

  return (
    <section className="space-y-5">
      <Titel de="Ziele" fr="les objectifs" />

      <div className="heft heft-ruhig overflow-hidden rounded-[8px] pt-[38px] pr-4 pb-7 pl-[calc(var(--rand)+12px)]">
        <p className="text-2xl leading-8 font-bold">{ready === 0 ? 'Noch keine Situation geschafft' : `${ready} von ${status.length} Situationen geschafft`}</p>
        <p className="leading-8 text-leise">{learned.size} von {data.words.length} Wörtern gelernt</p>
        <label className="mt-4 block font-semibold">Fährst du nach Frankreich?
          <input type="date" value={settings.reiseDatum} onChange={(e) => void setzeEinstellung({ reiseDatum: e.target.value })}
            className="mt-1 block min-h-12 w-full rounded-[12px] border-2 border-linie bg-blatt px-3 text-base font-normal" /></label>
        {reise && <p className="pt-2 leading-8">{tage === 0 ? 'Heute geht es los. Bon voyage !' : <>Noch <b>{tage} {tage === 1 ? 'Tag' : 'Tage'}</b>. Mit {String(t.proTag).replace('.', ',')} neuen Wörtern am Tag kannst du bis dahin rund <b>{reise.woerter} Wörter</b> und <b>{reise.situationenBereit} von {reise.situationen}</b> Situationen (geschätzt).</>}</p>}
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold">Was du in Frankreich schon kannst</h2>
        <div className="blatt zeilen">
          {status.map(({ s, pct, ready: fertig, missing, known, total }) => {
            const Bild = BILD[s.bild]
            return (
              <div key={s.id}>
                <button className="flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left" aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? undefined : s.id)}>
                  <Bild size={26} className={`shrink-0 ${fertig ? 'text-richtig' : pct ? 'text-akzent' : 'text-leise'}`} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2"><b>{s.title}</b><span className={`shrink-0 text-sm tabular-nums ${fertig ? 'font-bold text-richtig' : 'text-leise'}`}>{fertig ? <><Check size={16} className="inline" /> geschafft</> : `${pct} %`}</span></span>
                    <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-blatt-2"><span className={`block h-full rounded-full ${fertig ? 'bg-richtig' : 'bg-akzent'}`} style={{ width: `${pct}%` }} /></span>
                  </span>
                  <ChevronDown size={18} className={`shrink-0 text-leise transition-transform ${open === s.id ? 'rotate-180' : ''}`} />
                </button>
                {open === s.id && (
                  <div className="space-y-2 px-4 pb-4">
                    <p>{s.canDo}</p>
                    <div className="flex items-start gap-3 rounded-[12px] bg-blatt-2 p-3"><div className="flex-1"><p lang="fr" className="text-lg font-semibold">{s.phrase.fr}</p><p className="text-leise">{s.phrase.de}</p></div><PlayButtons text={s.phrase.fr} size="sm" volume={settings.volume} /></div>
                    <p className="text-sm text-leise">{known} von {total} Schlüsselwörtern{s.minWords && `, dazu insgesamt ${Math.min(learned.size, s.minWords)} von ${s.minWords} Wörtern`}</p>
                    {missing.length > 0 && <p className="text-sm">Fehlt noch: <span lang="fr">{missing.map(mitArtikel).join(', ')}</span></p>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="blatt space-y-2 p-4">
        <h2 className="text-xl font-bold">Wie viel verstehst du schon?</h2>
        <p>Du kennst geschätzt <b>{jetzt.low} bis {jetzt.high} %</b> der Wörter, die in französischen Filmen gesprochen werden.</p>
        <div className="relative h-2.5 overflow-hidden rounded-full bg-blatt-2" aria-hidden><div className="absolute inset-y-0 left-0 bg-akzent/40" style={{ width: `${jetzt.high}%` }} /><div className="absolute inset-y-0 left-0 bg-akzent" style={{ width: `${jetzt.low}%` }} /></div>
        <p>{stufe(jetzt.mid)}</p>
        <p className="text-sm text-leise">Gezählt wird, wie oft deine gelernten Wörter in Film-Untertiteln vorkommen. Wörter kennen ist noch nicht verstehen – Tempo und Grammatik kommen dazu.</p>
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold">Echtes Französisch</h2>
        <p className="text-sm text-leise">Ab der genannten Wortzahl solltest du vieles davon mitbekommen (grob geschätzt).</p>
        <div className="blatt zeilen">
          {MEDIEN.map((m) => {
            const frei = learned.size >= m.minWords
            const inhalt = <>
              {frei ? <ExternalLink size={22} className="mt-1 shrink-0 text-akzent" /> : <Lock size={22} className="mt-1 shrink-0 text-leise" />}
              <span className="min-w-0 flex-1"><b className="block">{m.title}</b><span className="block text-sm">{m.note}</span>
                <span className="block text-sm text-leise">{m.art}, ab {m.minWords} Wörtern{!frei && m === naechstes && ` – noch ${m.minWords - learned.size}`}</span></span></>
            return frei ? <a key={m.id} href={m.url} target="_blank" rel="noreferrer" className="flex gap-3 p-4">{inhalt}</a> : <div key={m.id} className="flex gap-3 p-4">{inhalt}</div>
          })}
        </div>
      </div>
    </section>
  )
}
