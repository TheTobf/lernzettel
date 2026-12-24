import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadData } from '../data'
import { db } from '../db'
import { istFaellig, isLearned } from '../srs'
import { aktuellerStreak, ERFOLGE, levelInfo, RAENGE, rangFuer } from '../motivation'
import { heatmap, prognose, trefferquote } from '../statistik'
import { DEFAULT_PROFILE, type CardKind } from '../types'
import { ALLE_BELOHNUNGEN } from '../content/pass'
import { gluecksbringerDa } from '../pass'
import Heute from '../components/Heute'
import { Titel } from '../components/Bausteine'

const ART: Record<CardKind, string> = { vokabel: 'Vokabeln', quiz: 'Quiz', form: 'Verben' }
const datum = (iso: string) => iso.split('-').reverse().slice(0, 2).join('.') + '.'

export default function Statistik() {
  const [total, setTotal] = useState(0)
  const cards = useLiveQuery(() => db.cards.toArray())
  const log = useLiveQuery(() => db.reviewLog.where('at').above(Date.now() - 30 * 86_400_000).toArray())
  const p = { ...DEFAULT_PROFILE, ...useLiveQuery(() => db.profile.get('me')) }
  const settings = useLiveQuery(() => db.settings.get('me'))
  useEffect(() => { loadData().then((d) => setTotal(d.words.length)) }, [])
  if (!cards || !log) return <p className="text-leise">Wird geladen …</p>

  const lv = levelInfo(p.xp)
  const rang = rangFuer(lv.level)
  const naechsterRang = RAENGE.find((r) => r.ab > lv.level)
  const woerter = cards.filter((c) => c.kind === 'vokabel' && isLearned(c)).length
  const heuteFaellig = cards.filter((c) => istFaellig(c)).length
  const quote = trefferquote(log)
  const tage = heatmap(p.activeDays, 18)
  const prog = prognose(cards, 14)
  const maxProg = Math.max(1, ...prog.map((x) => x.anzahl))
  const lernTage = Object.keys(p.activeDays).length
  const erfolge = new Set(p.achievements)
  const titel = ALLE_BELOHNUNGEN.find((b) => b.id === settings?.title)

  const erreicht = ERFOLGE.filter((e) => erfolge.has(e.id)).length
  return (
    <section className="space-y-5">
      <Titel de="Statistik" fr="les progrès" />

      <div className="blatt flex items-center gap-4 p-4">
        <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-[14px] bg-akzent text-auf-akzent"><span className="text-xs">Level</span><span className="text-2xl leading-none font-extrabold">{lv.level}</span></div>
        <div className="min-w-0 flex-1">
          <div><b lang="fr" className="text-lg">{rang.fr}</b> <span className="text-leise">{rang.de}</span></div>
          {titel && <div className="text-sm font-semibold text-akzent">{titel.name}</div>}
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-blatt-2"><div className="h-full rounded-full bg-gold-flaeche" style={{ width: `${lv.ratio * 100}%` }} /></div>
          <div className="mt-1 text-sm text-leise">Noch {lv.need - lv.into} Punkte bis Level {lv.level + 1}{naechsterRang && `, „${naechsterRang.fr}“ ab Level ${naechsterRang.ab}`}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Zahl n={`${woerter}`} sub={`von ${total} Wörtern gelernt`} />
        <Zahl n={`${aktuellerStreak(p, Date.now(), gluecksbringerDa(p))}`} sub={`Tage in Folge, Rekord\u00a0${p.bestStreak}`} />
        <Zahl n={quote.gesamt === undefined ? '–' : `${Math.round(quote.gesamt * 100)} %`} sub="gewusst (30 Tage)" />
        <Zahl n={`${heuteFaellig}`} sub="Karten heute offen" />
      </div>
      <Heute />

      {Object.keys(quote.proArt).length > 0 && (
        <div className="blatt space-y-2 p-4">
          <h2 className="font-bold">Gewusst nach Bereich</h2>
          {(Object.entries(quote.proArt) as [CardKind, number][]).map(([k, q]) => (
            <div key={k} className="flex items-center gap-3"><span className="w-20">{ART[k]}</span><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-blatt-2"><div className="h-full rounded-full bg-akzent" style={{ width: `${q * 100}%` }} /></div><span className="w-12 text-right tabular-nums">{Math.round(q * 100)} %</span></div>
          ))}
        </div>
      )}

      <div className="blatt space-y-2 p-4">
        <h2 className="font-bold">Lerntage</h2>
        <p className="text-sm text-leise">{lernTage === 0 ? 'Hier füllt sich ab dem ersten Lerntag ein Kästchen pro Tag.' : `${lernTage} ${lernTage === 1 ? 'Tag' : 'Tage'} insgesamt. Je kräftiger, desto mehr geübt.`}</p>
        <div className="flex justify-between gap-[3px]">
          {tage.map((woche, w) => (
            <div key={w} className="flex flex-1 flex-col gap-[3px]">
              {woche.map((t) => <div key={t.tag} title={`${datum(t.tag)} ${t.anzahl} Übungen`} className={`aspect-square w-full rounded-[3px] ${t.zukunft ? 'opacity-0' : ''} ${t.heute ? 'shadow-[0_0_0_2px_var(--weiblich)]' : ''} ${t.anzahl === 0 ? 'bg-blatt-2' : t.anzahl < 15 ? 'bg-akzent/40' : t.anzahl < 40 ? 'bg-akzent/70' : 'bg-akzent'}`} />)}
            </div>
          ))}
        </div>
      </div>

      <div className="blatt space-y-2 p-4">
        <h2 className="font-bold">So viele Karten kommen in den nächsten zwei Wochen</h2>
        {cards.length === 0 ? <p className="text-sm text-leise">Nach der ersten Lektion siehst du hier, wann welche Wörter wiederkommen.</p> : (
          <div className="flex h-32 items-end gap-1">
            {prog.map((x, i) => (
              <div key={x.tag} className="flex flex-1 flex-col items-center gap-1" title={`${datum(x.tag)} ${x.anzahl} Karten`}>
                <span className="text-xs tabular-nums">{x.anzahl || ''}</span>
                <div className={`w-full rounded-t-[4px] ${i === 0 ? 'bg-akzent' : 'bg-akzent/45'}`} style={{ height: `${Math.max(x.anzahl ? 3 : 1, (x.anzahl / maxProg) * 84)}px` }} />
                <span className="text-[0.65rem] text-leise">{i === 0 ? 'heute' : x.kurz}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold">Erfolge <span className="text-base font-normal text-leise">{erreicht} von {ERFOLGE.length}</span></h2>
        <div className="blatt zeilen">
          {ERFOLGE.map((e) => {
            const da = erfolge.has(e.id)
            return <div key={e.id} className={`flex min-h-14 items-center gap-3 px-4 py-2 ${da ? '' : 'text-leise'}`}><span className={`w-8 text-center text-2xl ${da ? '' : 'opacity-40 grayscale'}`} aria-hidden>{e.icon}</span><span className="flex-1"><b className="block">{e.name}</b><span className="block text-sm">{e.text}</span></span>{da && <span className="text-sm font-bold text-richtig">geschafft</span>}</div>
          })}
        </div>
      </div>
    </section>
  )
}

const Zahl = ({ n, sub }: { n: string; sub: string }) => <div className="blatt p-3.5"><div className="text-3xl font-extrabold tabular-nums">{n}</div><div className="text-sm text-leise">{sub}</div></div>
